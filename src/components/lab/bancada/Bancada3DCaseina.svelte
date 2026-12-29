<script lang="ts">
  // ============================================================
  // Bancada3DCaseina.svelte — a bancada 3D do isolamento da caseína.
  // Liga o MOTOR (src/lab/motor/caseina-do-leite.svelte.ts) à CENA (src/lab/cena/cenaCaseina.ts).
  // Gestos centrais: girar o botão da chapa e pingar o ácido olhando o pHmetro.
  // ============================================================
  import { onMount } from 'svelte';
  import dados from '../../../data/lab/caseina-do-leite.json';
  import { criarCenaCaseina, type CenaCaseina, type EstadoCena } from '../../../lab/cena/cenaCaseina';
  import { DESTINOS, PREVISOES, REAGENTES, SIM, type BancadaCaseina, type Leite, type Reagente } from '../../../lab/motor/caseina-do-leite.svelte';
  import { fmt } from '../../../lab/formato';
  import { CASEINA_G, PI } from '../../../lab/modelos/caseina';
  import { JanelaAcoes, rotulosDaVez } from '../../../lab/tela/janelaAcoes.svelte';
  import { Demonstracao } from '../../../lab/tela/demonstracao';
  import CurvaCaseina from './CurvaCaseina.svelte';
  import LupaCaseina from './LupaCaseina.svelte';
  import MassaCaseina from './MassaCaseina.svelte';
  import JanelaDoObjeto from './JanelaDoObjeto.svelte';
  import ReprodutorDemonstracao from './ReprodutorDemonstracao.svelte';
  import Regua from '../../visuais/Regua.svelte';
  import './bancada3d.css';

  let { b, aoQuadro }: { b: BancadaCaseina; aoQuadro: (alvo: string) => void } = $props();

  const links = dados.reagentes_seguranca.lista;
  const ficha: Record<string, number> = { 'frasco-acetico': 0, 'frasco-hcl': 1, 'frasco-naoh': 2, 'frasco-biureto': 3 };
  const doFrasco: Record<string, Reagente> = { 'frasco-acetico': 'acetico', 'frasco-hcl': 'hcl', 'frasco-naoh': 'naoh' };

  let palco: HTMLDivElement;
  let cena = $state<CenaCaseina | null>(null);
  const jan = new JanelaAcoes({
    cena: () => cena,
    palco: () => palco,
    nomeNaCena: (a) => cenaNome(paraObjeto(a)),
    margem: (nome) => MARGEM[nome] ?? 3,
    aoQuadro: (a) => aoQuadro(a),
    semJanela: () => b.modo === 'demonstracao',
  });
  const sel = $derived(jan.sel);
  type Painel = 'curva' | 'massa' | 'lupa';
  let erro = $state('');
  let painel = $state<Painel | null>(null);
  let ocupado = $state(false);
  let rep: { parar: (reiniciar?: boolean) => void } | undefined = $state();

  onMount(() => {
    try {
      cena = criarCenaCaseina(palco);
    } catch {
      erro = 'Este aparelho não conseguiu abrir o 3D (WebGL). O roteiro, os quadros e a discussão continuam abaixo.';
      return;
    }
    const c = cena;
    c.aoTocar((a) => { c.arrumar(); if (b.fluxo) fechar(); else if (!ocupado) void jan.escolher(a); });
    c.anticolisaoRotulos([]);
    c.aoT((d) => b.ajustarT(b.Talvo + d));
    c.aoLeite(() => void porLeite('desnatado'));
    c.aoMover((para) => void (para === 'gelo' ? gelar() : filtrar()));
    c.aoTempo((dt) => { if (!ocupado) b.passar(dt); });
    c.aoSoltarResiduo((item, destino) => b.descartar(item === 'res-soro' ? 'soro' : 'tubos', destino));
    return () => c.destruir();
  });

  // ---------- motor → cena ----------
  /** molhado e já pesado, o sólido volta ao funil para secar */
  const naBalanca = $derived(!!b.pesagem && !(b.pesagem.umido && b.seco));
  const massa3D = $derived(Math.min(1, b.produto / 5));
  const estado = $derived<EstadoCena>({
    onde: b.onde, posto: b.posto, integral: b.leite === 'integral', volume: b.volume, solido: b.solido, pH: b.pH, T: b.T, Talvo: b.Talvo,
    fluxo: b.fluxo?.modo ?? null,
    torta: b.coleta && !naBalanca ? massa3D * (b.seco ? 0.75 : 1) : 0, seco: b.seco, produto: naBalanca ? 0.3 + 0.7 * massa3D : 0, soro: !!b.coleta && !b.biureto, massa: naBalanca ? b.pesagem!.g : null,
    tubos: b.biureto ? 'violeta' : 'nada',
    resSoro: b.biureto && !b.soroFora, resTubos: b.biureto && !b.tubosFora,
    rotBq: b.posto && b.onde !== 'vazio' ? `<b>pH ${fmt(b.pH, 2)}</b> · ${fmt(b.T, 0)} °C` : '',
    niveis: { acetico: 0.7 - b.add.acetico / 160, hcl: 0.7 - b.add.hcl / 160, naoh: 0.7 - b.add.naoh / 160 },
    niveisBombonas: { aquoso: 0.15, metais: b.tubosFora ? 0.25 : 0.12 },
  });
  $effect(() => cena?.aplicar(estado));
  $effect(() => cena?.definirArrastaveis([...(estado.resSoro ? ['res-soro'] : []), ...(estado.resTubos ? ['estante'] : [])]));

  let geracaoVista = 0;
  $effect(() => {
    if (b.geracao === geracaoVista) return;
    geracaoVista = b.geracao;
    painel = null;
    cena?.arrumar();
    jan.limpar();
  });
  // o painel acompanha a etapa e sai da frente durante os movimentos
  const PAINEL: Record<string, Painel> = { prever: 'curva', acido: 'curva', gelo: 'lupa', secar: 'massa', biureto: 'massa' };
  const painelDaEtapa = () => (painel = b.concluido ? 'massa' : (PAINEL[b.atual.id] ?? null));
  $effect(() => { void b.atual.id; if (!ocupado) painelDaEtapa(); });

  // ---------- tutorial: objeto da vez ----------
  const proximo = $derived.by((): string | null => {
    if (b.concluido || ocupado || b.fluxo) return null;
    switch (b.atual.id) {
      case 'fichas': return 'frasco-acetico';
      case 'aquecer': return !b.posto ? 'leite' : Math.abs(b.Talvo - SIM.T_alvo_C) <= SIM.T_folga_C ? null : 'chapa';
      case 'acido': return b.pH < PI ? 'frasco-naoh' : 'frasco-acetico';
      case 'gelo': return b.onde === 'gelo' ? null : 'bequer';
      case 'filtrar': return b.coleta ? 'buchner' : 'bequer';
      case 'secar': return b.seco ? 'balanca' : 'buchner';
      case 'biureto': return 'frasco-biureto';
      case 'residuos': return b.soroFora ? 'estante' : 'res-soro';
      default: return null;
    }
  });
  const guiado = $derived(b.modo === 'tutorial' || b.modo === 'demonstracao' || b.ajudaVisivel);
  $effect(() => cena?.destacar(guiado && proximo ? proximo : null));
  const dica = $derived.by((): string => {
    if (ocupado) return 'Acompanhe na bancada.';
    if (b.fluxo) return b.fluxo.reag === 'naoh' ? 'Subindo. Pare em 4,6.' : b.pH > 5.4 ? 'Olhe o pHmetro e o leite.' : b.pH > PI + 0.25 ? 'Está talhando. Passe para gotas.' : b.pH > PI - 0.1 ? 'Pare agora.' : 'Passou do ponto: pare.';
    const id = b.atual.id;
    switch (proximo) {
      case 'frasco-acetico': return id === 'fichas' ? 'Toque no ácido acético e confirme a leitura das fichas.' : 'Toque no ácido acético e comece a pingar.';
      case 'leite': return 'Toque na caixa e ponha 100 mL de leite no béquer.';
      case 'chapa': return 'Gire o botão esquerdo da chapa até 40 °C.';
      case 'frasco-naoh': return 'Passou de 4,6. Pingue um pouco de NaOH para voltar.';
      case 'bequer': return id === 'gelo' ? 'Arraste o béquer até o banho de gelo.' : 'Verta no Büchner.';
      case 'buchner': return id === 'secar' ? 'Deixe o sólido secar ao ar.' : 'Lave com água gelada.';
      case 'balanca': return 'Pese o sólido seco.';
      case 'frasco-biureto': return 'Toque no biureto e diga onde o violeta vai aparecer.';
      case 'res-soro': return 'O soro não tem nada perigoso. Para onde ele vai?';
      case 'estante': return 'Os tubos têm cobre. Arraste a estante até a bombona certa.';
      default:
        if (id === 'aquecer') return 'Espere chegar perto de 40 °C.';
        if (id === 'prever') return 'Arraste a marca na régua de pH até onde você acha que o leite talha.';
        return 'Espere esfriar.';
    }
  });

  // ---------- objetos ----------
  const OBJETOS = [
    { id: 'leite', nome: 'Leite', sobre: 'O desnatado quase não tem gordura. O integral tem.' },
    { id: 'chapa', nome: 'Chapa com agitação', sobre: 'O botão esquerdo é a temperatura.' },
    { id: 'bequer', nome: 'Béquer', sobre: 'Vai da chapa para o gelo e do gelo para o funil.' },
    { id: 'phmetro', nome: 'pHmetro', sobre: 'Mostra o pH e a temperatura do leite.' },
    { id: 'frasco-acetico', nome: 'Ácido acético', sobre: 'Fraco: perto de 4,6 o pH desce devagar.' },
    { id: 'frasco-hcl', nome: 'HCl', sobre: 'Forte: passa do ponto com poucos mL.' },
    { id: 'frasco-naoh', nome: 'NaOH', sobre: 'Só para voltar, se o pH passar de 4,6.' },
    { id: 'banho-gelo', nome: 'Banho de gelo', sobre: 'Firma os flocos antes do papel.' },
    { id: 'buchner', nome: 'Funil de Büchner', sobre: 'Os flocos ficam no papel; o soro cai no Kitasato.' },
    { id: 'balanca', nome: 'Balança', sobre: 'Quatro casas decimais.' },
    { id: 'frasco-biureto', nome: 'Biureto', sobre: 'Azul sozinho, violeta com proteína.' },
    { id: 'estante', nome: 'Tubos de ensaio', sobre: 'Um com o sólido, outro com o soro.' },
    { id: 'res-soro', nome: 'Soro', sobre: 'Água, lactose, sais e proteínas do soro.' },
    { id: 'bombonas', nome: 'Bombonas', sobre: 'Aquosos; metais pesados.' },
    { id: 'pia', nome: 'Pia', sobre: 'Desta vez, serve para uma das coisas.' },
  ];
  const QUADROS = dados.quadros.itens.map((q) => ({ id: q.alvo, nome: `Quadro: ${q.titulo}` }));
  const paraObjeto = (a: string): string =>
    a.startsWith('residuo-') ? 'bombonas' : a.startsWith('chapa') ? 'chapa' : a === 'eletrodo' ? 'phmetro' : ['kitassato', 'vacuo'].includes(a) ? 'buchner' : ['display', 'tara', 'porta', 'prato', 'produto'].includes(a) ? 'balanca' : a;
  const cenaNome = (id: string) => (id === 'bombonas' ? 'residuo-ácidos/bases aquosos' : id);
  const objetoSel = $derived(sel ? (OBJETOS.find((o) => o.id === paraObjeto(sel)) ?? null) : null);
  const MARGEM: Record<string, number> = { balanca: 1.8, chapa: 2.4, bequer: 3, phmetro: 2.2, leite: 2.4, buchner: 2.6, 'banho-gelo': 2.4, estante: 2.8, 'res-soro': 3, pia: 2.2, 'residuo-ácidos/bases aquosos': 2.4 };
  const ROT_ETAPA: Record<string, string[]> = { aquecer: ['bequer'], prever: ['bequer'], acido: ['bequer'], gelo: ['bequer'], secar: ['balanca'], residuos: [] };
  const ROT_OBJ: Record<string, string> = { bequer: 'bequer', balanca: 'balanca' };
  $effect(() => cena?.mostrarRotulos(rotulosDaVez(b, objetoSel?.id, ROT_ETAPA, ROT_OBJ)));

  // ---------- demonstração narrada ----------
  const DEMO: Record<string, { legenda: string; cam: string }> = {
    fichas: { cam: 'frasco-acetico', legenda: 'O ácido acético a 5% é tão forte quanto vinagre. O cuidado maior é com o biureto, que tem cobre em base forte.' },
    aquecer: { cam: 'bequer', legenda: '100 mL de leite desnatado, a 40 °C. O pHmetro marca 6,6.' },
    prever: { cam: 'phmetro', legenda: 'Antes do ácido, um palpite: talha em pH 5?' },
    talha: { cam: 'bequer', legenda: 'Por um bom tempo, nada muda. Perto de 5, aparecem os primeiros flocos.' },
    ponto: { cam: 'bequer', legenda: 'Em gotas até 4,6. Sem carga, as micelas não se afastam mais: sólido de um lado, soro amarelado do outro.' },
    gelo: { cam: 'banho-gelo', legenda: 'No gelo, os flocos ficam firmes.' },
    filtrar: { cam: 'buchner', legenda: 'Flocos no papel, soro no Kitasato. Água gelada leva o resto da lactose.' },
    secar: { cam: 'balanca', legenda: 'Seco, o sólido pesa perto dos 2,72 g esperados. Molhado, pesaria mais do que o leite tinha.' },
    biureto: { cam: 'estante', legenda: 'Violeta nos dois tubos. O soro ainda tem um quinto da proteína do leite.' },
    residuos: { cam: 'bombonas', legenda: 'O soro pode ir para a pia, com água, se a norma local permitir. O cobre, nunca: metais pesados.' },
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
  function abrir(reag: Reagente, modo: 'fio' | 'gotas') {
    if (ocupado) return;
    if (!b.abrir(reag, modo)) { if (b.fichasLidas && b.posto && b.prev === null) { jan.limpar(); painel = 'curva'; } return; }
    jan.limpar();
    painel = 'curva';
    jan.verVisao('chapa');
  }
  function fechar() { b.fechar(); }
  async function porLeite(qual: Leite) {
    if (ocupado || !b.porLeite(qual)) return;
    await mover('leite', () => cena?.porLeite());
    jan.verVisao('chapa');
  }
  async function gelar() {
    if (ocupado) return;
    if (!b.gelar()) { cena?.arrumar(); return; }
    await mover('gelo', () => cena?.gelar());
  }
  async function filtrar() {
    if (ocupado) return;
    if (!b.filtrar()) { cena?.arrumar(); return; }
    await mover('buchner', () => cena?.filtrar(massa3D));
  }
  async function noFunil(ok: boolean, s: number) {
    if (ok) await mover('buchner', () => cena?.passarNoFunil(s));
  }
  async function pesar() {
    if (ocupado || !b.pesar()) return;
    await mover(null, () => { void cena?.focarObjeto('balanca', 1.8); return cena?.pesar(0.3 + 0.7 * massa3D, b.seco); });
  }
  async function testar() {
    if (ocupado || !b.testar()) return;
    await mover('tubos', () => cena?.testar());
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
        <button type="button" class="mini" aria-pressed={painel === 'curva'} onclick={() => alternar('curva')}>Régua de pH</button>
        <button type="button" class="mini" aria-pressed={painel === 'massa'} onclick={() => alternar('massa')}>Massa</button>
        <button type="button" class="mini" aria-pressed={painel === 'lupa'} onclick={() => alternar('lupa')}>Lupa</button>
      </div>
    </div>

    {#if b.fluxo && b.modo !== 'demonstracao'}
      {@const x = b.fluxo}
      <div class="parar torneira" class:ao-lado={painel !== null} role="group" aria-label={`Adição de ${REAGENTES[x.reag]}`}>
        <button type="button" class="botao botao-secundario" aria-pressed={x.modo === 'fio'} onclick={() => b.abrir(x.reag, 'fio')}>Fio</button>
        <button type="button" class="botao botao-secundario" aria-pressed={x.modo === 'gotas'} onclick={() => b.abrir(x.reag, 'gotas')}>Gotas</button>
        <button type="button" class="botao botao-principal" onclick={fechar}>Parar (pH {fmt(b.pH, 2)})</button>
      </div>
    {/if}
    {#if b.mensagem && !ocupado}<p class={`msg ${b.mensagem.tipo}`} class:ao-lado={painel !== null} role="status">{b.mensagem.texto}</p>{/if}

    {#if objetoSel && b.modo !== 'demonstracao'}
      {@const id = objetoSel.id}
      <JanelaDoObjeto {jan} objeto={objetoSel}>
        {#if ficha[id] !== undefined}
          <p class="legenda"><a href={links[ficha[id]].url} target="_blank" rel="noopener">{links[ficha[id]].nome}: ficha GHS no PubChem</a>. {links[ficha[id]].frases}.</p>
        {/if}
        {#if id === 'frasco-biureto' && b.fichasLidas && b.coleta && !b.biureto && !b.prevBiureto}
          <div class="prever" role="group" aria-label="Previsão">
            <p>Onde o violeta vai aparecer?</p>
            {#each PREVISOES as x}<button type="button" class="mini" onclick={() => { b.preverBiureto(x.id); void testar(); }}>{x.nome}</button>{/each}
          </div>
        {/if}
        <div class="botoes">
          {#if ficha[id] !== undefined && !b.fichasLidas}
            <button type="button" class="botao botao-principal" onclick={() => { b.lerFichas(); void jan.escolher(id); }}>Li as fichas e vou usar EPI</button>
          {:else if doFrasco[id]}
            <button type="button" class="botao botao-principal" disabled={ocupado || b.onde !== 'chapa'} onclick={() => abrir(doFrasco[id], 'fio')}>Em fio</button>
            <button type="button" class="botao botao-secundario" disabled={ocupado || b.onde !== 'chapa'} onclick={() => abrir(doFrasco[id], 'gotas')}>Em gotas</button>
          {:else if id === 'frasco-biureto' || id === 'estante'}
            {#if estado.resTubos}
              <div class="botoes" role="group" aria-label="Destino dos tubos">
                <span class="legenda">Levar para:</span>
                {#each DESTINOS as t}<button type="button" class="mini" onclick={() => b.descartar('tubos', t.id)}>{t.nome}</button>{/each}
              </div>
            {:else if !b.coleta}<p class="legenda">Espera o sólido e o soro da filtração.</p>
            {:else if b.biureto}<p class="legenda">Tubos recolhidos.</p>
            {:else if b.prevBiureto || b.modo === 'livre'}<button type="button" class="botao botao-principal" disabled={ocupado} onclick={testar}>Pingar o biureto</button>
            {:else if id === 'estante'}<p class="legenda">Toque no frasco de biureto para começar.</p>{/if}
          {:else if id === 'leite'}
            {#if b.posto}<p class="legenda">Leite {b.leite}, já no béquer.</p>
            {:else}
              <button type="button" class="botao botao-principal" disabled={ocupado} onclick={() => porLeite('desnatado')}>100 mL do desnatado</button>
              <button type="button" class="botao botao-secundario" disabled={ocupado} onclick={() => porLeite('integral')}>100 mL do integral</button>
            {/if}
          {:else if id === 'chapa'}
            <p class="mono">chapa {b.Talvo} °C{b.posto && b.onde === 'chapa' ? ` · leite ${fmt(b.T, 0)} °C` : ''}</p>
            <div class="regua"><Regua valor={b.Talvo} min={SIM.T_sala_C} max={SIM.T_max_C} passo={1} marcas={[SIM.T_alvo_C, SIM.T_soro_C]} rotulo="Temperatura da chapa" falado={(v) => `${v} graus Celsius`} onmudou={(v) => b.ajustarT(v)} desativado={b.onde !== 'chapa'} /></div>
          {:else if id === 'bequer' || id === 'banho-gelo'}
            {#if b.onde === 'vazio' || !b.posto}<p class="legenda">Vazio.</p>
            {:else}
              <p class="mono">pH {fmt(b.pH, 2)} · {fmt(b.T, 0)} °C · {fmt(b.volume, 0)} mL</p>
              {#if b.onde === 'chapa'}<button type="button" class="botao botao-principal" disabled={ocupado} onclick={gelar}>Levar ao gelo</button>{/if}
              {#if b.onde === 'gelo' || b.modo === 'livre'}<button type="button" class="botao {b.onde === 'gelo' ? 'botao-principal' : 'botao-secundario'}" disabled={ocupado} onclick={filtrar}>Verter no Büchner</button>{/if}
            {/if}
          {:else if id === 'phmetro'}
            <button type="button" class="botao botao-secundario" onclick={() => (painel = 'curva')}>Ver a régua de pH</button>
          {:else if id === 'buchner'}
            {#if !b.coleta}<p class="legenda">Espera os flocos.</p>
            {:else if naBalanca}<p class="legenda">O sólido está na balança.{#if b.pesagem?.umido} Molhado.{/if}</p>
              {#if b.pesagem?.umido}<button type="button" class="botao botao-principal" disabled={ocupado} onclick={() => void noFunil(b.secar(), 1.8)}>Voltar ao funil e secar</button>{/if}
            {:else}
              <button type="button" class="botao botao-secundario" disabled={ocupado || b.lavada} onclick={() => void noFunil(b.lavar(), 1.4)}>{b.lavada ? 'Lavado' : 'Lavar com água gelada'}</button>
              <button type="button" class="botao botao-secundario" disabled={ocupado || b.seco} onclick={() => void noFunil(b.secar(), 1.8)}>{b.seco ? 'Seco' : 'Secar ao ar'}</button>
            {/if}
          {:else if id === 'balanca'}
            <button type="button" class="botao botao-principal" disabled={ocupado || !b.coleta} onclick={pesar}>Pesar o sólido</button>
          {:else if id === 'res-soro'}
            {#if estado.resSoro}
              <div class="botoes" role="group" aria-label="Destino do soro">
                <span class="legenda">Levar para:</span>
                {#each DESTINOS as t}<button type="button" class="mini" onclick={() => b.descartar('soro', t.id)}>{t.nome}</button>{/each}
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
      {#if painel === 'curva'}<CurvaCaseina {b} />{:else if painel === 'massa'}<MassaCaseina {b} />{:else}<LupaCaseina {b} />{/if}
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
  <p class="legenda">Peças genéricas, sem marca, em escala aproximada; aquecer, gelar e secar correm acelerados. Gire o botão da chapa, arraste o leite até o béquer e o béquer até o gelo. Arraste o fundo para girar a câmera.</p>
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
  .torneira { display: flex; gap: var(--espaco-1); }
  .torneira [aria-pressed='true'] { outline: var(--contorno-foco) solid var(--destaque); }
  .moldura { position: relative; }
  .lupa-fixa { position: absolute; z-index: 2; left: var(--espaco-2); bottom: var(--espaco-2); width: 19rem; padding: var(--espaco-2); background: var(--superficie); border: var(--borda-fina) solid var(--destaque); border-radius: var(--raio-md); }
  @media (max-width: 60rem) { .lupa-fixa { position: static; width: auto; max-width: 26rem; margin: var(--espaco-2) auto 0; } }
</style>
