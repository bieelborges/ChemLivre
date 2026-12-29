<script lang="ts">
  // ============================================================
  // Bancada3DAldolica.svelte — a bancada 3D da aldólica cruzada (dibenzalacetona).
  // Liga o MOTOR (src/lab/motor/aldolica-cruzada.svelte.ts) à CENA (src/lab/cena/cenaAldolica.ts).
  // Gestos centrais: puxar os êmbolos até 2 para 1 e levar a seringa, metade por vez, até a base.
  // ============================================================
  import { onMount } from 'svelte';
  import dados from '../../../data/lab/aldolica-cruzada.json';
  import { criarCenaAldolica, type CenaAldolica, type EstadoCena } from '../../../lab/cena/cenaAldolica';
  import { DESTINOS, SIM, type BancadaAldolica, type Residuo } from '../../../lab/motor/aldolica-cruzada.svelte';
  import { fmt } from '../../../lab/formato';
  import { JanelaAcoes, rotulosDaVez } from '../../../lab/tela/janelaAcoes.svelte';
  import { Demonstracao } from '../../../lab/tela/demonstracao';
  import ReceitaAldolica from './ReceitaAldolica.svelte';
  import LupaAldolica from './LupaAldolica.svelte';
  import FusaoAldolica from './FusaoAldolica.svelte';
  import RmnAldolica from './RmnAldolica.svelte';
  import JanelaDoObjeto from './JanelaDoObjeto.svelte';
  import ReprodutorDemonstracao from './ReprodutorDemonstracao.svelte';
  import './bancada3d.css';

  let { b, aoQuadro }: { b: BancadaAldolica; aoQuadro: (alvo: string) => void } = $props();

  const links = dados.reagentes_seguranca.lista;
  const ficha: Record<string, number> = { 'frasco-benz': 0, 'frasco-acet': 1, 'frasco-base': 2, 'frasco-acoet': 3, 'frasco-cdcl3': 4 };

  let palco: HTMLDivElement;
  let cena = $state<CenaAldolica | null>(null);
  const jan = new JanelaAcoes({
    cena: () => cena,
    palco: () => palco,
    nomeNaCena: (a) => cenaNome(paraObjeto(a)),
    margem: (nome) => MARGEM[nome] ?? 3,
    aoQuadro: (a) => aoQuadro(a),
    semJanela: () => b.modo === 'demonstracao',
  });
  const sel = $derived(jan.sel);
  type Painel = 'receita' | 'lupa' | 'fusao' | 'rmn';
  let erro = $state('');
  let painel = $state<Painel | null>(null);
  let ocupado = $state(false);
  let rep: { parar: (reiniciar?: boolean) => void } | undefined = $state();

  onMount(() => {
    try {
      cena = criarCenaAldolica(palco);
    } catch {
      erro = 'Este aparelho não conseguiu abrir o 3D (WebGL). O roteiro, os quadros e a discussão continuam abaixo.';
      return;
    }
    const c = cena;
    c.aoTocar((a) => { c.arrumar(); if (!ocupado) void jan.escolher(a); });
    c.anticolisaoRotulos([]);
    c.aoSeringa((qual, n) => { if (b.fichasLidas && (b.prev !== null || b.modo === 'livre')) { painel = 'receita'; b.medir(qual, b[qual] + n * SIM.passo_mL); } });
    c.aoJuntar(() => void juntar());
    c.aoFiltrar(() => void filtrar());
    c.aoTubo(() => void medirRmn());
    c.aoTempo((dt) => { if (!ocupado) b.passar(dt); });
    c.aoSoltarResiduo((item, destino) => b.descartar(ITEM[item], destino));
    return () => c.destruir();
  });

  // ---------- motor → cena ----------
  const ITEM: Record<string, Residuo> = { 'res-filtrado': 'filtrado', 'res-mae': 'mae', 'tubo-rmn': 'tubo' };
  /** molhado e já pesado, o sólido volta ao funil para secar */
  const naBalanca = $derived(!!b.pesagem && !(b.pesagem.umido && b.seco) && !b.puro);
  const massa3D = $derived(Math.min(1, (b.pesagem?.g ?? 3) / 3.4));
  const noFim = $derived(!!b.puro);
  const vMistura = $derived(((b.benz + b.acet) * 3) / 4.2);
  const estado = $derived<EstadoCena>({
    base: b.base, agitando: b.agitando, vazio: !!b.coleta,
    cor: Math.min(1, b.conv * 2.2), solido: b.min1 < SIM.turva_min ? 0 : b.conv, pegajoso: b.erros.includes('benzaldeido'),
    s1: b.misturada ? vMistura * (1 - b.metades / 2) : b.benz, s2: b.misturada ? 0 : b.acet, misturada: b.misturada,
    torta: b.coleta && !naBalanca && !noFim ? 0.8 * (b.seco ? 0.8 : 1) : 0, seco: b.seco, filtrado: !!b.coleta && !b.puro, pH: b.coleta && !b.puro ? b.pH : null,
    produto: naBalanca ? massa3D : noFim ? 0.6 : 0, puro: noFim, massa: naBalanca ? b.pesagem!.g : null,
    tubo: b.tubo,
    resFiltrado: noFim && !b.fora.includes('filtrado'), resMae: noFim && !b.fora.includes('mae'), resTubo: b.tubo && !b.fora.includes('tubo'),
    rotA: b.metades && !b.coleta ? `<b>${fmt(b.min1 + 0, 0)} min</b>${b.conv > 0.05 ? ' · amarelo' : ''}` : '',
    rotPf: b.pfPuro ? `cristais: <b>${fmt(b.pfPuro[0], 0)}–${fmt(b.pfPuro[1], 0)} °C</b>` : b.pfBruto ? `bruto: <b>${fmt(b.pfBruto[0], 0)}–${fmt(b.pfBruto[1], 0)} °C</b>` : '',
    niveisBombonas: { aquoso: b.fora.includes('filtrado') ? 0.25 : 0.14, organico: b.fora.includes('mae') ? 0.25 : 0.14, halogenado: b.fora.includes('tubo') ? 0.2 : 0.12 },
  });
  $effect(() => cena?.aplicar(estado));
  $effect(() => cena?.definirArrastaveis([...(estado.resFiltrado ? ['res-filtrado'] : []), ...(estado.resMae ? ['res-mae'] : []), ...(estado.resTubo ? ['tubo-rmn'] : [])]));

  let geracaoVista = 0;
  $effect(() => {
    if (b.geracao === geracaoVista) return;
    geracaoVista = b.geracao;
    painel = null;
    cena?.arrumar();
    jan.limpar();
  });
  // o painel acompanha a etapa e sai da frente durante os movimentos
  const PAINEL: Record<string, Painel> = { prever: 'receita', medir: 'receita', juntar: 'lupa', fusao: 'fusao', rmn: 'rmn' };
  const painelDaEtapa = () => (painel = b.concluido ? 'rmn' : b.modo === 'livre' ? painel : (PAINEL[b.atual.id] ?? null));
  $effect(() => { void b.atual.id; if (!ocupado) painelDaEtapa(); });

  // passados os 15 min, sai a lupa e a câmera mostra a seringa e o Erlenmeyer juntos
  const falta = $derived(b.metades === 1 && b.pronta && !ocupado && b.modo !== 'demonstracao');
  $effect(() => { if (falta) { painel = null; jan.verVisao('seringas'); } });

  // ---------- tutorial: objeto da vez ----------
  const proximo = $derived.by((): string | null => {
    if (b.concluido || ocupado) return null;
    switch (b.atual.id) {
      case 'fichas': return 'frasco-benz';
      case 'base': return b.base ? 'chapa' : 'frasco-base';
      case 'juntar': return !b.agitando ? 'chapa' : b.metades === 0 || (b.metades === 1 && b.pronta) ? 'seringa-1' : null;
      case 'filtrar': return b.coleta ? 'buchner' : 'erlenmeyer';
      case 'pesar': return b.seco ? 'balanca' : 'buchner';
      case 'recristalizar': return 'frasco-acoet';
      case 'fusao': return 'aparelho-pf';
      case 'rmn': return b.tubo ? null : 'tubo-rmn';
      case 'residuos': return !b.fora.includes('filtrado') ? 'res-filtrado' : !b.fora.includes('mae') ? 'res-mae' : 'tubo-rmn';
      default: return null;
    }
  });
  const guiado = $derived(b.modo === 'tutorial' || b.modo === 'demonstracao' || b.ajudaVisivel);
  $effect(() => cena?.destacar(guiado && proximo ? proximo : null));
  const dica = $derived.by((): string => {
    if (ocupado) return 'Acompanhe na bancada.';
    const id = b.atual.id;
    switch (proximo) {
      case 'frasco-benz': return 'Toque no benzaldeído e confirme a leitura das fichas.';
      case 'frasco-base': return 'Toque na solução de NaOH e verta no Erlenmeyer.';
      case 'chapa': return 'Ligue a agitação. Sem calor.';
      case 'seringa-1': return b.metades ? 'Agora, a outra metade.' : 'Arraste a seringa até o Erlenmeyer: sai metade.';
      case 'erlenmeyer': return 'Arraste o Erlenmeyer até o Büchner.';
      case 'buchner': return id === 'pesar' ? 'Seque ao ar.' : b.lavagens ? 'O papel ainda azula. Lave de novo.' : 'Lave com água e olhe o papel indicador.';
      case 'balanca': return 'Pese o bruto.';
      case 'frasco-acoet': return 'Toque no acetato de etila para recristalizar.';
      case 'aparelho-pf': return b.pfBruto ? 'Agora, a faixa dos cristais.' : 'Meça a faixa do bruto.';
      case 'tubo-rmn': return id === 'rmn' ? 'Puxe o tubo para cima: ele vai ao espectrômetro.' : 'O CDCl₃ tem cloro. Arraste o tubo até a bombona certa.';
      case 'res-filtrado': return 'O filtrado é água com soda. Para onde vai?';
      case 'res-mae': return 'O acetato de etila não tem cloro. Para onde vai?';
      default:
        if (id === 'prever') return 'Responda no painel da receita.';
        if (id === 'medir') return b.noAlvo ? 'Dois para um. Misture.' : 'Puxe os êmbolos, na bancada ou no painel.';
        if (id === 'rmn') return 'No painel, leve os dois traços às duas linhas.';
        return b.min1 < SIM.turva_min ? 'Olhe a cor.' : 'Espere, com agitação.';
    }
  });

  // ---------- objetos ----------
  const OBJETOS = [
    { id: 'frasco-benz', nome: 'Benzaldeído', sobre: 'Líquido incolor com cheiro de amêndoa. Só recebe o ataque.' },
    { id: 'frasco-acet', nome: 'Acetona', sobre: 'Tem CH₃ dos dois lados da carbonila.' },
    { id: 'seringa-1', nome: 'Seringa do benzaldeído', sobre: 'Puxe o êmbolo na vertical. Depois de misturar, ela leva metade por vez.' },
    { id: 'seringa-2', nome: 'Seringa da acetona', sobre: 'Puxe o êmbolo na vertical.' },
    { id: 'frasco-base', nome: 'Solução de NaOH', sobre: 'Em água e etanol: o etanol dissolve o benzaldeído.' },
    { id: 'chapa', nome: 'Chapa com agitação', sobre: 'Aqui, só agitação: a reação corre entre 20 e 25 °C.' },
    { id: 'erlenmeyer', nome: 'Erlenmeyer', sobre: 'É onde os dois líquidos incolores ficam amarelos.' },
    { id: 'buchner', nome: 'Funil de Büchner', sobre: 'O sólido fica no papel; a soda sai com a água.' },
    { id: 'papel-ph', nome: 'Papel indicador', sobre: 'Azul com a soda, verde quando ela acaba.' },
    { id: 'balanca', nome: 'Balança', sobre: 'Quatro casas decimais.' },
    { id: 'frasco-acoet', nome: 'Acetato de etila', sobre: 'Dissolve o produto quente: 2,5 mL para cada grama.' },
    { id: 'aparelho-pf', nome: 'Ponto de fusão', sobre: 'Uma faixa para o bruto, outra para os cristais.' },
    { id: 'frasco-cdcl3', nome: 'CDCl₃', sobre: 'O deutério no lugar do H não aparece no espectro.' },
    { id: 'tubo-rmn', nome: 'Tubo de RMN', sobre: 'Vai a um espectrômetro de 250 MHz.' },
    { id: 'res-filtrado', nome: 'Filtrado', sobre: 'Água, etanol e NaOH.' },
    { id: 'res-mae', nome: 'Água-mãe', sobre: 'Acetato de etila com um quinto do produto.' },
    { id: 'bombonas', nome: 'Bombonas', sobre: 'Aquosos; orgânicos sem cloro; halogenados.' },
  ];
  const QUADROS = dados.quadros.itens.map((q) => ({ id: q.alvo, nome: `Quadro: ${q.titulo}` }));
  const paraObjeto = (a: string): string =>
    a.startsWith('residuo-') || a === 'pia' ? 'bombonas' : a.startsWith('chapa') ? 'chapa' : a.startsWith('pf-') ? 'aparelho-pf' : a === 'erlenmeyer-2' ? 'frasco-acoet' : ['kitassato', 'vacuo'].includes(a) ? 'buchner' : ['display', 'tara', 'porta', 'prato', 'produto'].includes(a) ? 'balanca' : a;
  const cenaNome = (id: string) => (id === 'bombonas' ? 'residuo-ácidos/bases aquosos' : id);
  const objetoSel = $derived(sel ? (OBJETOS.find((o) => o.id === paraObjeto(sel)) ?? null) : null);
  const MARGEM: Record<string, number> = { balanca: 1.8, chapa: 2.4, erlenmeyer: 3, 'seringa-1': 3, 'seringa-2': 3, buchner: 2.6, 'papel-ph': 4, 'aparelho-pf': 2.2, 'tubo-rmn': 2.6, 'res-filtrado': 3, 'res-mae': 3, 'residuo-ácidos/bases aquosos': 2.4 };
  const ROT_ETAPA: Record<string, string[]> = { juntar: ['erlenmeyer'], filtrar: ['papel-ph'], pesar: ['balanca'], fusao: ['pf'], residuos: [] };
  const ROT_OBJ: Record<string, string> = { erlenmeyer: 'erlenmeyer', balanca: 'balanca', 'aparelho-pf': 'pf', 'papel-ph': 'papel-ph', buchner: 'papel-ph' };
  $effect(() => cena?.mostrarRotulos(rotulosDaVez(b, objetoSel?.id, ROT_ETAPA, ROT_OBJ)));

  // ---------- demonstração narrada ----------
  const DEMO: Record<string, { legenda: string; cam: string }> = {
    fichas: { cam: 'frasco-benz', legenda: 'NaOH queima, e os solventes pegam fogo. Fichas, luvas e nenhuma chama.' },
    base: { cam: 'chapa', legenda: 'NaOH em água e etanol, com agitação, entre 20 e 25 °C.' },
    prever: { cam: 'seringa-1', legenda: 'A acetona tem dois lados iguais: cabe um benzaldeído em cada.' },
    medir: { cam: 'seringa-1', legenda: '2,55 mL de benzaldeído e 0,90 mL de acetona: dois para um. Misturados, sem base, nada acontece.' },
    metade: { cam: 'erlenmeyer', legenda: 'Metade na base. Em dois ou três minutos, uma nuvem amarela.' },
    resto: { cam: 'erlenmeyer', legenda: 'A outra metade e mais 30 min. Dois líquidos incolores viraram uma papa amarela.' },
    filtrar: { cam: 'buchner', legenda: 'No funil, água até o papel parar de azular. O produto não se dissolve e fica.' },
    pesar: { cam: 'balanca', legenda: 'O bruto seco: mais de 90% do possível.' },
    recristalizar: { cam: 'buchner', legenda: 'Acetato de etila quente dissolve; ao esfriar, cristais. Um quinto se perde, com as impurezas.' },
    fusao: { cam: 'aparelho-pf', legenda: 'Bruto: 104 a 107 °C. Cristais: 110 a 111 °C. Mais alta e mais estreita.' },
    rmn: { cam: 'tubo-rmn', legenda: 'No espectro, nenhum CH₃. E as duas linhas do dubleto, a 15,9 Hz, dizem que a dupla é trans.' },
    residuos: { cam: 'bombonas', legenda: 'Soda nos aquosos, acetato de etila nos orgânicos, CDCl₃ nos halogenados.' },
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
  async function porBase() { if (!ocupado && b.porBase()) { await mover('chapa', () => cena?.porBase()); jan.verVisao('chapa'); } }
  async function misturar() {
    const [v1, v2] = [b.benz, b.acet];
    if (ocupado || !b.misturar()) return;
    await mover('seringas', () => cena?.misturar(((v1 + v2) * 3) / 4.2, v1, v2));
    if (b.modo === 'livre') jan.verVisao('chapa');
  }
  async function juntar() {
    const de = vMistura * (1 - b.metades / 2);
    if (ocupado || !b.juntar()) return;
    // o relógio para durante o transporte; a cor muda quando a seringa volta
    await mover('chapa', () => cena?.juntar(de, vMistura * (1 - b.metades / 2)));
    jan.verVisao('chapa');
    painel = 'lupa';
  }
  async function filtrar() { if (!ocupado && b.filtrar()) await mover('buchner', () => cena?.filtrar(0.8)); }
  async function noFunil(ok: boolean, s: number) { if (ok) await mover('buchner', () => cena?.passarNoFunil(s)); }
  async function pesar() {
    if (ocupado || !b.pesar()) return;
    await mover(null, () => { void cena?.focarObjeto('balanca', 1.8); return cena?.pesar(massa3D); });
  }
  async function recristalizar() { if (!ocupado && b.recristalizar()) await mover('cristais', () => cena?.recristalizar(0.6)); }
  async function fundir(qual: 'bruto' | 'puro') {
    if (ocupado || !b.medirPf(qual)) return;
    const [i, z] = (qual === 'bruto' ? b.pfBruto : b.pfPuro)!;
    await mover('pf', () => cena?.rampaPf(i, z));
    painel = 'fusao';
  }
  async function medirRmn() {
    if (ocupado || b.tubo || !b.porTubo()) return;
    await mover('rmn', () => cena?.medirRmn());
    painel = 'rmn';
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
        <button type="button" class="mini" aria-pressed={painel === 'lupa'} onclick={() => alternar('lupa')}>Lupa</button>
        <button type="button" class="mini" aria-pressed={painel === 'fusao'} onclick={() => alternar('fusao')}>Fusão</button>
        <button type="button" class="mini" aria-pressed={painel === 'rmn'} onclick={() => alternar('rmn')}>RMN</button>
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
          {:else if id === 'frasco-base'}
            <button type="button" class="botao botao-principal" disabled={ocupado || b.base} onclick={porBase}>{b.base ? 'Já no Erlenmeyer' : 'Verter no Erlenmeyer'}</button>
          {:else if id === 'chapa'}
            <button type="button" class="botao {b.agitando ? 'botao-secundario' : 'botao-principal'}" disabled={ocupado || !!b.coleta} onclick={() => { b.agitar(); if (b.atual.id === 'prever') { jan.limpar(); jan.verVisao('seringas'); } }}>{b.agitando ? 'Desligar a agitação' : 'Ligar a agitação'}</button>
          {:else if ['frasco-benz', 'frasco-acet', 'seringa-1', 'seringa-2'].includes(id)}
            {#if b.misturada}
              <button type="button" class="botao botao-principal" disabled={ocupado || b.metades === 2 || !!b.coleta} onclick={juntar}>{b.metades === 2 ? 'Seringa vazia' : b.metades ? 'Pôr a outra metade' : 'Pôr metade na base'}</button>
            {:else}<button type="button" class="botao botao-principal" onclick={() => { jan.limpar(); painel = 'receita'; jan.verVisao('seringas'); }}>Medir</button>{/if}
          {:else if id === 'erlenmeyer'}
            {#if b.coleta}<p class="legenda">Vazio.</p>
            {:else}
              <p class="mono">{b.base ? (b.metades ? `${fmt(b.min1, 0)} min` : 'base, sem reagentes') : 'vazio'}</p>
              <button type="button" class="botao botao-principal" disabled={ocupado || !b.metades} onclick={filtrar}>Verter no Büchner</button>
            {/if}
          {:else if id === 'buchner' || id === 'papel-ph'}
            {#if !b.coleta}<p class="legenda">Espera o sólido.</p>
            {:else if noFim}<p class="legenda">Já filtrou os cristais.</p>
            {:else if naBalanca}<p class="legenda">O sólido está na balança.{#if b.pesagem?.umido} Molhado.{/if}</p>
              {#if b.pesagem?.umido}<button type="button" class="botao botao-principal" disabled={ocupado} onclick={() => void noFunil(b.secar(), 1.6)}>Voltar ao funil e secar</button>{/if}
            {:else}
              <button type="button" class="botao {b.pH > SIM.pH_neutro ? 'botao-principal' : 'botao-secundario'}" disabled={ocupado || b.pH <= SIM.pH_neutro || b.seco} onclick={() => void noFunil(b.lavar(), 1.1)}>{b.pH <= SIM.pH_neutro ? 'Lavado' : 'Lavar com água'}</button>
              <button type="button" class="botao {b.pH > SIM.pH_neutro ? 'botao-secundario' : 'botao-principal'}" disabled={ocupado || b.seco} onclick={() => void noFunil(b.secar(), 1.6)}>{b.seco ? 'Seco' : 'Secar ao ar'}</button>
            {/if}
          {:else if id === 'balanca'}
            <button type="button" class="botao botao-principal" disabled={ocupado || !b.coleta || noFim} onclick={pesar}>Pesar o sólido</button>
          {:else if id === 'frasco-acoet'}
            <button type="button" class="botao botao-principal" disabled={ocupado || noFim || !b.pesagem} onclick={recristalizar}>{noFim ? 'Recristalizado' : 'Recristalizar o bruto'}</button>
          {:else if id === 'aparelho-pf'}
            <button type="button" class="botao {b.pfBruto ? 'botao-secundario' : 'botao-principal'}" disabled={ocupado || !b.pesagem} onclick={() => fundir('bruto')}>Bruto</button>
            <button type="button" class="botao {b.pfBruto ? 'botao-principal' : 'botao-secundario'}" disabled={ocupado || !b.puro} onclick={() => fundir('puro')}>Cristais</button>
          {:else if id === 'frasco-cdcl3' || (id === 'tubo-rmn' && !b.tubo)}
            <button type="button" class="botao botao-principal" disabled={ocupado || b.tubo} onclick={medirRmn}>{b.tubo ? 'Espectro pronto' : 'Encher o tubo e medir'}</button>
            <a class="legenda" href={`${import.meta.env.BASE_URL.replace(/\/$/, '')}/equipamentos/rmn-supercondutor`}>O espectrômetro por dentro</a>
          {:else if ITEM[id]}
            {#if id === 'tubo-rmn' ? estado.resTubo : id === 'res-mae' ? estado.resMae : estado.resFiltrado}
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
      {#if painel === 'receita'}<ReceitaAldolica {b} aoMisturar={misturar} />{:else if painel === 'lupa'}<LupaAldolica {b} />{:else if painel === 'fusao'}<FusaoAldolica {b} />{:else}<RmnAldolica {b} />{/if}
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
  <p class="legenda">Peças genéricas, sem marca, em escala aproximada; a reação e a secagem correm aceleradas. Puxe os êmbolos na vertical, leve a seringa até a base e o Erlenmeyer até o funil. Arraste o fundo para girar a câmera.</p>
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
