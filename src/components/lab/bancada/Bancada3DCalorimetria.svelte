<script lang="ts">
  // ============================================================
  // Bancada3DCalorimetria.svelte — a bancada 3D do calorímetro de copos.
  // Liga o MOTOR (src/lab/motor/calorimetria.svelte.ts) à CENA (src/lab/cena/cenaCalorimetria.ts).
  // Gestos centrais: girar o botão da chapa, arrastar o béquer até o copo e levar a reta até a mistura.
  // ============================================================
  import { onMount } from 'svelte';
  import dados from '../../../data/lab/calorimetria-neutralizacao.json';
  import { criarCenaCalorimetria, type CenaCalorimetria, type EstadoCena } from '../../../lab/cena/cenaCalorimetria';
  import { SIM, TRATAMENTOS, nomeDe, type Acido, type BancadaCalorimetria, type Meio, type Troca } from '../../../lab/motor/calorimetria.svelte';
  import { fmt } from '../../../lab/formato';
  import { JanelaAcoes, rotulosDaVez } from '../../../lab/tela/janelaAcoes.svelte';
  import { Demonstracao } from '../../../lab/tela/demonstracao';
  import BalancoCalor from './BalancoCalor.svelte';
  import GraficoTemperatura from './GraficoTemperatura.svelte';
  import LupaCalorimetria from './LupaCalorimetria.svelte';
  import JanelaDoObjeto from './JanelaDoObjeto.svelte';
  import ReprodutorDemonstracao from './ReprodutorDemonstracao.svelte';
  import Regua from '../../visuais/Regua.svelte';
  import './bancada3d.css';

  let { b, aoQuadro }: { b: BancadaCalorimetria; aoQuadro: (alvo: string) => void } = $props();

  const reduz = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const links = dados.reagentes_seguranca.lista;
  const ficha: Record<string, number> = { 'frasco-naoh': 0, 'frasco-hcl': 1, 'frasco-hno3': 2, 'frasco-hac': 3 };
  const acidoDe: Record<string, Acido> = { 'frasco-hcl': 'hcl', 'frasco-hno3': 'hno3', 'frasco-hac': 'hac' };

  let palco: HTMLDivElement;
  let cena = $state<CenaCalorimetria | null>(null);
  const jan = new JanelaAcoes({
    cena: () => cena,
    palco: () => palco,
    nomeNaCena: (a) => cenaNome(paraObjeto(a)),
    margem: (nome) => MARGEM[nome] ?? 3,
    aoQuadro: (a) => aoQuadro(a),
    semJanela: () => b.modo === 'demonstracao',
  });
  const sel = $derived(jan.sel);
  let erro = $state('');
  let painel = $state<'grafico' | 'conta' | 'lupa' | null>(null);
  let ocupado = $state(false);
  let porDentro = $state(false);
  let rep: { parar: (reiniciar?: boolean) => void } | undefined = $state();

  onMount(() => {
    try {
      cena = criarCenaCalorimetria(palco);
    } catch {
      erro = 'Este aparelho não conseguiu abrir o 3D (WebGL). O roteiro, os quadros e a discussão continuam abaixo.';
      return;
    }
    const c = cena;
    c.aoTocar((a) => { c.arrumarBequer(); if (!ocupado) void jan.escolher(a); });
    c.anticolisaoRotulos([]);
    c.aoAquecer((p) => b.aquecer(b.tQuente + p));
    c.aoArrastarTampa((posta) => { if (posta !== b.tampa) b.trocarTampa(posta); });
    c.aoVerter(() => void despejar());
    c.aoSoltarResiduo((_item, destino) => b.esvaziar(destino));
    return () => c.destruir();
  });

  // ---------- motor → cena ----------
  const podeDescartar = $derived(!!b.noCopo && !b.corrida && (b.marcado(b.noCopo) || b.comDefeito(b.noCopo)));
  const temCopo = $derived(!!b.porcao || !!b.noCopo);
  const naChapa = $derived(b.noBequer === 'agua' || (!b.noBequer && !b.ensaios.agua));
  const pts = $derived(b.noCopo && b.ultimo === b.noCopo ? b.curvaVisivel : []);
  const T = $derived(!temCopo ? null : (pts.at(-1)?.T ?? SIM.T_sala_C));
  const gasto = $derived((b.porcao === 'naoh' ? 1 : 0) + Object.keys(b.ensaios).filter((t) => t !== 'agua').length);
  const nivel = (a: Acido) => (b.ensaios[a] || b.noBequer === a ? 0.72 : 0.8);
  const estado = $derived<EstadoCena>({
    copo_mL: b.noCopo ? 100 : b.porcao ? 50 : 0,
    bequer: { onde: naChapa ? 'chapa' : 'mesa', mL: b.noBequer ? SIM.volume_mL : 0, rotulo: b.noBequer ? `${nomeDe(b.noBequer)}: <b>${fmt(b.tBequer, 1)} °C</b>` : '' },
    chapa: { ligada: b.noBequer === 'agua' && b.tQuente > SIM.T_sala_C, T: b.noBequer === 'agua' ? b.tQuente : SIM.T_sala_C },
    tampaPosta: b.tampa && !!b.noCopo && !podeDescartar,
    porDentro,
    sondaDentro: temCopo && !podeDescartar,
    tela: { T, pts, fim: SIM.fim_s, faixa: b.noCopo === 'agua' ? [21, 33] : [21, 30] },
    rotCopo: b.noCopo ? 'copo: <b>100 mL</b>' : b.porcao ? `${b.porcao === 'agua' ? 'água' : 'NaOH'}: <b>${fmt(SIM.T_sala_C, 1)} °C</b>` : '',
    agitando: !!b.corrida && !ocupadoVertendo && !reduz,
    niveis: { agua: b.ensaios.agua ? 0.7 : 0.8, naoh: 0.85 - 0.07 * gasto, hcl: nivel('hcl'), hno3: nivel('hno3'), hac: nivel('hac') },
    niveisBombonas: { aquoso: b.recolhido ? 0.35 : 0.1, organico: 0.1 },
  });
  let ocupadoVertendo = $state(false);
  $effect(() => cena?.aplicar(estado));
  $effect(() => cena?.definirArrastaveis(podeDescartar ? ['copo'] : []));

  let geracaoVista = 0;
  $effect(() => {
    if (b.geracao === geracaoVista) return;
    geracaoVista = b.geracao;
    painel = null; porDentro = false;
    cena?.arrumarBequer();
    jan.limpar();
  });
  // o painel acompanha a etapa: gráfico para ler a mistura, conta para fechar o ΔH
  $effect(() => { if (b.ultimo && b.corrida) painel = 'grafico'; });
  $effect(() => {
    const id = b.concluido ? '' : b.atual.id;
    if (id === 'conta') painel = 'conta';
    else if (id === 'constante' || id === 'salto') painel = 'grafico';
    else if (id === 'solucoes' || id === 'residuos') painel = null;
  });

  // ---------- tutorial: objeto da vez ----------
  const proximo = $derived.by((): string | null => {
    if (b.concluido || b.corrida) return null;
    if (b.comDefeito(b.noCopo)) return 'copo';
    const preparar = (frasco: string): string | null =>
      b.noCopo ? (podeDescartar ? 'copo' : null) : b.porcao !== 'naoh' ? 'frasco-naoh' : !b.noBequer || b.noBequer === 'agua' ? frasco : !b.mesmaT ? 'bequer' : b.tampa ? 'bequer' : 'tampa';
    switch (b.atual.id) {
      case 'fichas': return 'frasco-naoh';
      case 'fria': return 'frasco-agua';
      case 'quente': return 'chapa-temp';
      case 'misturar': case 'neutralizar': return b.tampa ? 'bequer' : 'tampa';
      case 'solucoes': case 'repetir': return preparar(`frasco-${b.acidoDaVez}`);
      case 'residuos': return 'copo';
      default: return null;
    }
  });
  const guiado = $derived(b.modo === 'tutorial' || b.modo === 'demonstracao' || b.ajudaVisivel);
  $effect(() => cena?.destacar(guiado && proximo ? proximo : null));
  const dica = $derived.by((): string => {
    if (b.corrida) return 'Siga a temperatura no gráfico.';
    if (b.comDefeito(b.noCopo)) return `Arraste o copo até a ${b.noCopo === 'agua' ? 'pia' : 'bombona de ácidos e bases'} e refaça.`;
    switch (proximo) {
      case 'frasco-naoh': return b.fichasLidas ? 'Toque no NaOH e ponha 50 mL no copo.' : 'Toque no frasco de NaOH e confirme a leitura das fichas.';
      case 'frasco-agua': return 'Toque na água e ponha 50 mL no copo.';
      case 'chapa-temp': return 'Arraste o botão da chapa até a água ficar de 15 a 20 °C mais quente.';
      case 'tampa': return 'Arraste a tampa na direção do copo.';
      case 'frasco-hcl': case 'frasco-hno3': case 'frasco-hac': return `Toque no ${nomeDe(b.acidoDaVez)} e ponha 50 mL no béquer.`;
      case 'bequer': return b.noBequer !== 'agua' && !b.mesmaT ? 'O ácido ainda está morno: toque no béquer e espere.' : b.faltaPrever ? 'Toque no béquer e faça a previsão.' : 'Arraste o béquer até o copo, de uma vez.';
      case 'copo': return b.noCopo === 'agua' ? 'Arraste o copo até a pia: é só água.' : 'Arraste o copo até a bombona de ácidos e bases.';
      default: return b.atual.id === 'conta' ? 'Na conta, toque no que recebeu calor e em quem acabou primeiro.' : 'No gráfico, arraste a ponta da reta até a mistura.';
    }
  });

  // ---------- objetos ----------
  const OBJETOS = [
    { id: 'frasco-agua', nome: 'Água destilada', sobre: 'À temperatura da sala, 22,0 °C.' },
    { id: 'frasco-naoh', nome: 'NaOH', sobre: '1,0 mol/L. Em 50 mL, 0,0500 mol: é quem acaba primeiro.' },
    { id: 'frasco-hcl', nome: 'HCl', sobre: '1,1 mol/L, um pouco em excesso. Chegou mais morno que a sala.' },
    { id: 'frasco-hno3', nome: 'HNO₃', sobre: '1,1 mol/L. Outro ácido forte, para comparar.' },
    { id: 'frasco-hac', nome: 'Ácido acético', sobre: '1,1 mol/L. Ácido fraco, um teste a mais.' },
    { id: 'chapa-temp', nome: 'Botão da chapa', sobre: 'Arraste para escolher a temperatura; a sonda da chapa segura a água nela.' },
    { id: 'bequer', nome: 'Béquer', sobre: 'A porção que vai ser despejada no copo.' },
    { id: 'copo', nome: 'Calorímetro', sobre: 'Dois copos de isopor dentro de um béquer de 400 mL.' },
    { id: 'tampa', nome: 'Tampa com agitador', sobre: 'Segura o calor. O arame mistura sem abrir o copo.' },
    { id: 'termometro', nome: 'Termômetro digital', sobre: 'Sonda de aço, uma leitura a cada 3 s.' },
    { id: 'bombonas', nome: 'Bombonas', sobre: 'Ácidos e bases aquosos; orgânicos não halogenados.' },
    { id: 'pia', nome: 'Pia', sobre: 'Só para a água da primeira etapa.' },
  ];
  const QUADROS = dados.quadros.itens.map((q) => ({ id: q.alvo, nome: `Quadro: ${q.titulo}` }));
  const paraObjeto = (a: string): string => (a === 'chapa' || a.startsWith('chapa-') ? 'chapa-temp' : a.startsWith('residuo-') ? 'bombonas' : a === 'proveta' ? 'frasco-agua' : a);
  const cenaNome = (id: string) => (id === 'bombonas' ? 'residuo-ácidos/bases aquosos' : id);
  const objetoSel = $derived(sel ? (OBJETOS.find((o) => o.id === paraObjeto(sel)) ?? null) : null);
  const MARGEM: Record<string, number> = { 'chapa-temp': 6, bequer: 3, copo: 2.2, tampa: 2.6, termometro: 2, pia: 2.2, 'residuo-ácidos/bases aquosos': 2.4 };
  const ROT_ETAPA: Record<string, string[]> = { quente: ['bequer'], misturar: ['bequer', 'copo'], solucoes: ['bequer', 'copo'], neutralizar: ['bequer', 'copo'], repetir: ['bequer', 'copo'] };
  const ROT_OBJ: Record<string, string> = { bequer: 'bequer', copo: 'copo', 'chapa-temp': 'bequer' };
  $effect(() => cena?.mostrarRotulos(rotulosDaVez(b, objetoSel?.id, ROT_ETAPA, ROT_OBJ)));

  const MEIOS: { id: Meio; nome: string }[] = [{ id: 'menos', nome: 'abaixo' }, { id: 'meio', nome: 'bem no meio' }, { id: 'mais', nome: 'acima' }];
  const TROCAS: { id: Troca; nome: string }[] = [{ id: 'menor', nome: 'menor' }, { id: 'igual', nome: 'igual' }, { id: 'maior', nome: 'maior' }];

  // ---------- demonstração narrada ----------
  const DEMO: Record<string, { legenda: string; cam: string }> = {
    fichas: { cam: 'frasco-naoh', legenda: 'Primeiro, as fichas. NaOH 1 mol/L queima a pele e os olhos. Óculos, jaleco e luvas.' },
    fria: { cam: 'copo', legenda: 'Antes da reação, medimos o copo. Entram 50 mL de água a 22,0 °C.' },
    quente: { cam: 'chapa-temp', legenda: 'Outros 50 mL vão a 40 °C, 18 °C acima.' },
    tampa: { cam: 'tampa', legenda: 'A tampa fica à mão: ela fecha logo depois da mistura.' },
    misturar: { cam: 'copo', legenda: 'Misturamos. Se o copo não absorvesse nada, daria 31,0 °C, o meio do caminho. Fica abaixo.' },
    constante: { cam: 'termometro', legenda: 'A reta de resfriamento volta até o instante da mistura. A diferença até 31,0 °C mostra quanto calor o copo leva.' },
    solucoes: { cam: 'copo', legenda: 'A água vai para a pia. Agora, 50 mL de NaOH no copo e 50 mL de HCl no béquer.' },
    esperar: { cam: 'bequer', legenda: 'O ácido chegou a 26 °C. Esperamos 20 minutos até ele ficar como a base; senão, esse calor entraria na conta.' },
    neutralizar: { cam: 'copo', legenda: 'O ácido cai de uma vez, a tampa fecha e a temperatura salta. H⁺ e OH⁻ viraram água.' },
    salto: { cam: 'termometro', legenda: 'De novo a reta até a mistura: o ΔT sem a perda para a sala, perto de 6 °C.' },
    conta: { cam: 'copo', legenda: 'Somamos o calor da água e o do copo e dividimos por 0,0500 mol de NaOH, que acabou primeiro. Dá perto de −56 kJ/mol.' },
    trocar: { cam: 'frasco-hno3', legenda: 'Copo esvaziado na bombona. Repetimos com HNO₃. A aposta: o calor por mol fica igual.' },
    repetir: { cam: 'termometro', legenda: 'As duas curvas quase se sobrepõem. Cloreto ou nitrato, tanto faz: eles só assistem.' },
    residuos: { cam: 'bombonas', legenda: 'Sobrou ácido, pH perto de 1,3. A mistura vai para a bombona de ácidos e bases.' },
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
  /** chama fn(0..1) por `ms`, no ritmo da tela */
  const quadros = (ms: number, fn: (k: number) => void) => new Promise<void>((fim) => {
    const dur = reduz ? 60 : ms;
    let ini = 0;
    const passo = (t: number) => {
      ini ||= t;
      const k = Math.min(1, (t - ini) / dur);
      fn(k);
      if (k < 1) requestAnimationFrame(passo); else fim();
    };
    requestAnimationFrame(passo);
  });
  async function porNoCopo(o: 'agua' | 'naoh') {
    if (ocupado || !b.porNoCopo(o)) return;
    ocupado = true;
    jan.verVisao('mistura');
    try { await cena?.verterProveta(); } finally { ocupado = false; }
  }
  async function despejar() {
    if (ocupado) return;
    if (b.faltaPrever) { cena?.arrumarBequer(); void jan.escolher('bequer'); }
    if (!b.misturar()) { cena?.arrumarBequer(); return; }
    ocupado = ocupadoVertendo = true;
    const g = b.geracao;
    jan.verVisao('mistura');
    try {
      await cena?.verterBequer(b.tampa);
      ocupadoVertendo = false;
      await quadros(7000, (f) => { if (g === b.geracao) b.avancar(f); });
    } finally { ocupado = ocupadoVertendo = false; }
  }
  const alternar = (p: 'grafico' | 'conta' | 'lupa') => (painel = painel === p ? null : p);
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
        <button type="button" class="mini" aria-pressed={painel === 'grafico'} onclick={() => alternar('grafico')}>Gráfico</button>
        <button type="button" class="mini" aria-pressed={painel === 'conta'} onclick={() => alternar('conta')}>Conta</button>
        <button type="button" class="mini" aria-pressed={painel === 'lupa'} onclick={() => alternar('lupa')}>Lupa</button>
      </div>
    </div>

    {#if b.mensagem}<p class={`msg ${b.mensagem.tipo}`} class:ao-lado={painel !== null} role="status">{b.mensagem.texto}</p>{/if}

    {#if objetoSel && b.modo !== 'demonstracao'}
      {@const id = objetoSel.id}
      <JanelaDoObjeto {jan} objeto={objetoSel}>
        {#if ficha[id] !== undefined}
          <p class="legenda"><a href={links[ficha[id]].url} target="_blank" rel="noopener">{links[ficha[id]].nome}: ficha GHS no PubChem</a>. {links[ficha[id]].frases}.</p>
        {/if}
        {#if id === 'bequer' && b.faltaPrever}
          <div class="prever" role="group" aria-label="Previsão">
            <p>{b.faltaPrever === 'meio' ? `50 mL a ${fmt(SIM.T_sala_C, 0)} °C com 50 mL a ${b.tQuente} °C. A mistura fica em relação a ${fmt((SIM.T_sala_C + b.tQuente) / 2, 1)} °C…` : `Com ${nomeDe(b.noBequer!)}, o calor por mol vai ser…`}</p>
            {#if b.faltaPrever === 'meio'}
              {#each MEIOS as m}<button type="button" class="mini" onclick={() => b.prever(m.id)}>{m.nome}</button>{/each}
            {:else}
              {#each TROCAS as m}<button type="button" class="mini" onclick={() => b.preverAcido(m.id)}>{m.nome}</button>{/each}
            {/if}
          </div>
        {/if}
        <div class="botoes">
          {#if ficha[id] !== undefined && !b.fichasLidas}
            <button type="button" class="botao botao-principal" onclick={() => b.lerFichas()}>Li as fichas e vou usar EPI</button>
          {:else if id === 'frasco-agua'}
            <button type="button" class="botao botao-principal" disabled={ocupado || temCopo} onclick={() => porNoCopo('agua')}>Pôr 50 mL no copo</button>
          {:else if id === 'frasco-naoh'}
            <button type="button" class="botao botao-principal" disabled={ocupado || b.porcao === 'naoh'} onclick={() => porNoCopo('naoh')}>{b.porcao === 'naoh' ? 'No copo ✓' : 'Pôr 50 mL no copo'}</button>
          {:else if acidoDe[id]}
            <button type="button" class="botao botao-principal" disabled={ocupado || b.noBequer === acidoDe[id]} onclick={() => b.porNoBequer(acidoDe[id])}>{b.noBequer === acidoDe[id] ? 'No béquer ✓' : 'Pôr 50 mL no béquer'}</button>
          {:else if id === 'chapa-temp'}
            <p class="mono">{b.ensaios.agua ? 'chapa desligada' : `água do béquer: ${b.tQuente} °C (${b.tQuente - SIM.T_sala_C} °C acima da fria)`}</p>
            {#if !b.ensaios.agua}<div class="regua"><Regua valor={b.tQuente} min={SIM.T_quente_min_C} max={SIM.T_quente_max_C} passo={1} marcas={[SIM.T_sala_C + SIM.dif_quente_min_C, SIM.T_sala_C + SIM.dif_quente_max_C]} rotulo="Temperatura da água" falado={(v) => `${v} graus`} onmudou={(v) => b.aquecer(v)} /></div>{/if}
          {:else if id === 'bequer'}
            <p class="mono">{b.noBequer ? `${nomeDe(b.noBequer)}: ${fmt(b.tBequer, 1)} °C` : 'vazio'}</p>
            {#if b.noBequer && b.noBequer !== 'agua'}
              <p class="legenda">Espera na bancada: {fmt(b.espera, 0)} min (o relógio só anda para a frente).</p>
              <div class="regua"><Regua bind:valor={() => b.espera, (v) => b.esperar(v)} min={0} max={SIM.espera_max_min} passo={1} rotulo="Tempo de espera" falado={(v) => `${v} minutos`} /></div>
            {/if}
            {#if b.noBequer}<button type="button" class="botao botao-principal" disabled={ocupado || !!b.faltaPrever} onclick={despejar}>Despejar no copo</button>{/if}
          {:else if id === 'tampa'}
            <button type="button" class="botao botao-principal" disabled={ocupado} onclick={() => b.trocarTampa(!b.tampa)}>{b.tampa ? 'Deixar o copo aberto' : 'Tampar depois da mistura'}</button>
          {:else if id === 'copo'}
            {#if T !== null}<p class="mono">{fmt(T, 1)} °C</p>{/if}
            <button type="button" class="botao botao-secundario" aria-pressed={porDentro} onclick={() => (porDentro = !porDentro)}>{porDentro ? 'Fechar o corte' : 'Ver por dentro'}</button>
            {#if podeDescartar}
              <div class="botoes" role="group" aria-label="Destino da mistura">
                <span class="legenda">Esvaziar em:</span>
                {#each TRATAMENTOS as t}<button type="button" class="mini" onclick={() => b.esvaziar(t.id)}>{t.nome}</button>{/each}
              </div>
            {/if}
          {:else if id === 'termometro'}
            <p class="mono">{T === null ? 'sonda no ar' : `${fmt(T, 1)} °C`}</p>
            <button type="button" class="botao botao-secundario" aria-pressed={painel === 'grafico'} onclick={() => alternar('grafico')}>{painel === 'grafico' ? 'Fechar o gráfico' : 'Ver o gráfico'}</button>
          {:else if id === 'bombonas'}
            <p class="legenda">Depois de cada neutralização, arraste o copo até a bombona certa.</p>
          {/if}
        </div>
      </JanelaDoObjeto>
    {/if}
  </div>
  {#if painel}
    <div class="lupa-fixa">
      {#if painel === 'grafico'}<GraficoTemperatura {b} />{:else if painel === 'conta'}<BalancoCalor {b} />{:else}<LupaCalorimetria {b} />{/if}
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
  <p class="legenda">Peças genéricas, sem marca, em escala aproximada; o tempo da curva passa acelerado. Arraste o botão da chapa, a tampa e o béquer na direção do copo; depois, arraste o copo até o descarte. Arraste o fundo para girar a câmera.</p>
</div>

<style>
  /* largura fixa e contorno no lugar da borda: medida arredondada quebrava o texto e cortava o botão */
  .palco :global(.acoes) { width: min(22rem, calc(100% - 16px)); border-width: 0; outline: var(--borda-fina) solid var(--borda); }
  .prever { display: flex; flex-wrap: wrap; gap: var(--espaco-1); }
  .prever p { flex-basis: 100%; }
  .palco .msg.msg { top: auto; bottom: var(--espaco-3); left: var(--espaco-2); right: var(--espaco-2); transform: none; width: fit-content; max-width: 34rem; margin-inline: auto; }
  @media (min-width: 60.01rem) { .palco .msg.ao-lado { left: 20.5rem; margin-inline: 0; } }
  .moldura { position: relative; }
  .lupa-fixa { position: absolute; z-index: 2; left: var(--espaco-2); bottom: var(--espaco-2); width: 19rem; padding: var(--espaco-2); background: var(--superficie); border: var(--borda-fina) solid var(--destaque); border-radius: var(--raio-md); }
  @media (max-width: 60rem) { .lupa-fixa { position: static; width: auto; max-width: 26rem; margin: var(--espaco-2) auto 0; } }
</style>
