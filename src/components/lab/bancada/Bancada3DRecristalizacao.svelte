<script lang="ts">
  // ============================================================
  // Bancada3DRecristalizacao.svelte — a bancada 3D da recristalização da acetanilida.
  // Liga o MOTOR (src/lab/motor/recristalizacao.svelte.ts) à CENA (src/lab/cena/cenaRecristalizacao.ts).
  // Gestos centrais: abrir e fechar o fio de água quente e levar o frasco de um lugar ao outro.
  // ============================================================
  import { onMount } from 'svelte';
  import dados from '../../../data/lab/recristalizacao-acetanilida.json';
  import { criarCenaRecristalizacao, type CenaRecristalizacao, type EstadoCena } from '../../../lab/cena/cenaRecristalizacao';
  import { AC, DESTINOS, SIM, type BancadaRecristalizacao } from '../../../lab/motor/recristalizacao.svelte';
  import { fmt } from '../../../lab/formato';
  import { volumeMinimo } from '../../../lab/modelos/recristalizacao';
  import { JanelaAcoes, rotulosDaVez } from '../../../lab/tela/janelaAcoes.svelte';
  import { Demonstracao } from '../../../lab/tela/demonstracao';
  import BalancoRecristalizacao from './BalancoRecristalizacao.svelte';
  import CurvaRecristalizacao from './CurvaRecristalizacao.svelte';
  import FusaoRecristalizacao from './FusaoRecristalizacao.svelte';
  import LupaRecristalizacao from './LupaRecristalizacao.svelte';
  import JanelaDoObjeto from './JanelaDoObjeto.svelte';
  import ReprodutorDemonstracao from './ReprodutorDemonstracao.svelte';
  import './bancada3d.css';

  let { b, aoQuadro }: { b: BancadaRecristalizacao; aoQuadro: (alvo: string) => void } = $props();

  const link = dados.reagentes_seguranca.lista[0];

  let palco: HTMLDivElement;
  let cena = $state<CenaRecristalizacao | null>(null);
  const jan = new JanelaAcoes({
    cena: () => cena,
    palco: () => palco,
    nomeNaCena: (a) => cenaNome(paraObjeto(a)),
    margem: (nome) => MARGEM[nome] ?? 3,
    aoQuadro: (a) => aoQuadro(a),
    semJanela: () => b.modo === 'demonstracao',
  });
  const sel = $derived(jan.sel);
  type Painel = 'curva' | 'fusao' | 'balanco' | 'lupa';
  let erro = $state('');
  let painel = $state<Painel | null>(null);
  let ocupado = $state(false);
  let rep: { parar: (reiniciar?: boolean) => void } | undefined = $state();

  onMount(() => {
    try {
      cena = criarCenaRecristalizacao(palco);
    } catch {
      erro = 'Este aparelho não conseguiu abrir o 3D (WebGL). O roteiro, os quadros e a discussão continuam abaixo.';
      return;
    }
    const c = cena;
    c.aoTocar((a) => { c.arrumar(); if (b.vertendo) agua(false); else if (!ocupado) void jan.escolher(a); });
    c.anticolisaoRotulos([]);
    c.aoA((para) => { if (para === 'filtrar') void filtrar(); else moverA(para); });
    c.aoB((para) => { if (para === 'buchner') void filtrarFrio(); else esfriar(para); });
    c.aoRaspar(() => void raspar());
    c.aoTempo((dt) => { if (!ocupado) b.passar(dt); });
    c.aoSoltarResiduo((item, destino) => b.descartar(item === 'res-papel' ? 'papel' : 'mae', destino));
    return () => c.destruir();
  });

  // ---------- motor → cena ----------
  /** molhados e já pesados, os cristais voltam ao funil para secar */
  const naBalanca = $derived(!!b.pesagem && !(b.pesagem.umido && b.seco >= 1));
  const recolher = $derived(!!b.pesagem && !b.pesagem.umido);
  const estado = $derived<EstadoCena>({
    ondeA: b.ondeA, V: b.V, restante: b.restante, carvao: b.carvao, fervendo: b.fervendo, vertendo: b.vertendo, transbordou: b.transbordada > 0, T: b.T,
    ondeB: b.ondeB, VB: b.filtrado && b.ondeB !== 'vazio' ? b.filtrado.V : 0, corante: !!b.filtrado && !b.filtrado.limpo, cristais: b.torta ? 0 : b.cristais, miudos: b.frio === 'rapido',
    papel: !b.filtrado || recolher ? 'limpo' : b.filtrado.limpo ? 'carvao' : 'areia', noPapel: b.filtrado && !recolher ? b.filtrado.papel + b.filtrado.semDissolver : 0,
    torta: b.torta && !naBalanca ? b.produto / AC : 0, produto: naBalanca ? 0.35 + (0.65 * b.produto) / AC : 0, mae: !!b.torta && !recolher, molhado: !!b.torta && b.seco < 1,
    massa: naBalanca ? b.pesagem!.g : null,
    resPapel: recolher && !b.papelFora, resMae: recolher && !b.maeFora,
    rotA: b.V && b.ondeA !== 'vazio' ? `<b>${fmt(b.V, 0)} mL</b> · ${fmt(b.T, 0)} °C` : '',
    rotB: b.filtrado && b.ondeB !== 'vazio' ? `<b>${fmt(b.Tb, 0)} °C</b>` : '',
    rotPf: ocupado ? '' : b.pfFinal ? `${fmt(b.pfFinal.ini, 1)} a <b>${fmt(b.pfFinal.fim, 1)} °C</b>` : b.pfBruto ? `${fmt(b.pfBruto.ini, 1)} a <b>${fmt(b.pfBruto.fim, 1)} °C</b>` : '',
    niveis: { bruto: 0.5, carvao: b.carvao ? 0.45 : 0.5 },
    niveisBombonas: { aquoso: b.maeFora ? 0.3 : 0.1, solidos: b.papelFora ? 0.35 : 0.15 },
  });
  $effect(() => cena?.aplicar(estado));
  $effect(() => cena?.definirArrastaveis([...(recolher && !b.papelFora ? ['res-papel'] : []), ...(recolher && !b.maeFora ? ['res-mae'] : [])]));

  let geracaoVista = 0;
  $effect(() => {
    if (b.geracao === geracaoVista) return;
    geracaoVista = b.geracao;
    painel = null;
    cena?.zerar();
    jan.limpar();
  });
  // o painel acompanha a etapa e sai da frente durante os movimentos
  const PAINEL: Record<string, Painel> = { agua: 'curva', resfriar: 'lupa', secar: 'balanco', 'pf-final': 'fusao', residuos: 'fusao' };
  const painelDaEtapa = () => (painel = b.concluido ? 'balanco' : (PAINEL[b.atual.id] ?? null));
  $effect(() => { void b.atual.id; if (!ocupado) painelDaEtapa(); });

  // ---------- tutorial: objeto da vez ----------
  const proximo = $derived.by((): string | null => {
    if (b.concluido || ocupado) return null;
    if (b.vertendo) return 'chaleira';
    switch (b.atual.id) {
      case 'fichas': return 'frasco-bruto';
      case 'pf-bruto': case 'pf-final': return 'aparelho-pf';
      case 'agua': return b.ondeA === 'bancada' ? 'erlenmeyer-a' : b.V < volumeMinimo(AC) ? 'chaleira' : null;
      case 'carvao':
        if (b.carvao) return b.ondeA === 'bancada' ? 'erlenmeyer-a' : null;
        return b.ondeA === 'chapa' ? 'erlenmeyer-a' : b.T > SIM.T_segura_carvao_C ? null : 'frasco-carvao';
      case 'filtrar': return !b.funilQuente ? 'funil' : b.ondeA === 'chapa' && !b.fervendo ? null : 'erlenmeyer-a';
      case 'resfriar':
        if (!b.frio) return 'erlenmeyer-b';
        return !b.cristais ? (b.resfriado ? 'bastao' : null) : b.cristais < 1 ? null : 'erlenmeyer-b';
      case 'buchner': return b.torta ? 'buchner' : b.Tb > 8 || b.cristais < 0.99 ? null : 'erlenmeyer-b';
      case 'secar': return b.seco < 1 ? 'buchner' : 'balanca';
      case 'residuos': return b.papelFora ? 'res-mae' : 'res-papel';
      default: return null;
    }
  });
  const guiado = $derived(b.modo === 'tutorial' || b.modo === 'demonstracao' || b.ajudaVisivel);
  $effect(() => cena?.destacar(guiado && proximo ? proximo : null));
  const dica = $derived.by((): string => {
    if (ocupado) return 'Acompanhe na bancada.';
    if (b.vertendo) return b.V < volumeMinimo(AC) ? 'Olhe o fundo do frasco. Ainda há sólido.' : 'Cabe tudo. Mais uns 10 a 15 mL de folga e pare.';
    const id = b.atual.id;
    switch (proximo) {
      case 'frasco-bruto': return 'Toque na acetanilida bruta e confirme a leitura da ficha.';
      case 'aparelho-pf': return id === 'pf-bruto' ? 'Toque no aparelho de ponto de fusão e meça o sólido bege.' : 'Meça de novo, agora com os cristais secos.';
      case 'chaleira': return 'Toque na chaleira e abra o fio de água.';
      case 'erlenmeyer-a':
        if (id === 'carvao') return b.carvao ? 'Volte o frasco à chapa e deixe ferver de novo.' : 'Tire o frasco da chapa: arraste para a esquerda.';
        if (id === 'filtrar') return b.ondeA === 'chapa' ? 'Fervendo e com o funil quente: arraste o frasco até o funil.' : 'Esfriou. Volte o frasco à chapa.';
        return 'Volte o frasco à chapa.';
      case 'frasco-carvao': return 'Parou de ferver. Toque no carvão e junte uma ponta de espátula.';
      case 'funil': return 'Toque no funil e aqueça com água fervente.';
      case 'erlenmeyer-b': return id === 'buchner' ? 'Verta os cristais no Büchner.' : !b.frio ? 'Toque no frasco do filtrado e escolha como esfriar.' : 'Cristais crescidos. Agora, sim, leve ao gelo.';
      case 'bastao': return 'A 20 °C e nada. Arraste o bastão para raspar o vidro.';
      case 'buchner': return id === 'secar' ? 'Deixe o ar passar pelos cristais até secar.' : 'Lave os cristais. Com que água?';
      case 'balanca': return 'Pese os cristais secos.';
      case 'res-papel': return 'Arraste o papel com carvão até os sólidos.';
      case 'res-mae': return 'Arraste a água-mãe até os aquosos.';
      default:
        if (id === 'agua') return 'Espere: os últimos grãos ainda estão dissolvendo.';
        if (id === 'carvao') return b.carvao ? 'Espere ferver outra vez.' : `Espere baixar de ${SIM.T_segura_carvao_C} °C. Agora está a ${fmt(b.T, 0)}.`;
        if (id === 'filtrar') return 'Espere ferver de novo.';
        if (id === 'buchner') return 'Deixe o frasco esfriar no gelo.';
        return b.cristais ? 'Os cristais estão crescendo. Não mexa.' : 'Esfriando devagar. Sem mexer.';
    }
  });

  // ---------- objetos ----------
  const OBJETOS = [
    { id: 'frasco-bruto', nome: 'Acetanilida bruta', sobre: '5,0 g já estão no Erlenmeyer: acetanilida, um corante e um pouco de areia.' },
    { id: 'aparelho-pf', nome: 'Aparelho de ponto de fusão', sobre: 'Aquece um capilar com o sólido e mostra a temperatura em que ele derrete.' },
    { id: 'chaleira', nome: 'Água fervente', sobre: 'Dissolve o sólido e aquece o funil.' },
    { id: 'erlenmeyer-a', nome: 'Erlenmeyer da solução', sobre: 'Vai da chapa para a bancada e, no fim, para o funil.' },
    { id: 'chapa', nome: 'Chapa', sobre: 'Mantém a solução fervendo.' },
    { id: 'frasco-carvao', nome: 'Carvão ativo', sobre: 'Prende o corante. Aqui, 0,10 g.' },
    { id: 'funil', nome: 'Funil com papel pregueado', sobre: 'As pregas dão mais área de papel, e a solução passa antes de esfriar.' },
    { id: 'erlenmeyer-b', nome: 'Erlenmeyer do filtrado', sobre: 'Recebe a solução limpa. É nele que os cristais nascem.' },
    { id: 'bastao', nome: 'Bastão de vidro', sobre: 'Raspa o vidro por dentro e dá um começo ao cristal.' },
    { id: 'banho-gelo', nome: 'Banho de gelo', sobre: 'Para terminar o resfriamento, não para começar.' },
    { id: 'buchner', nome: 'Funil de Büchner', sobre: 'Filtra a frio, com vácuo.' },
    { id: 'balanca', nome: 'Balança', sobre: 'Quatro casas decimais.' },
    { id: 'res-papel', nome: 'Papel com carvão', sobre: 'O que ficou na filtração a quente.' },
    { id: 'res-mae', nome: 'Água-mãe', sobre: 'A água que passou pelo Büchner.' },
    { id: 'bombonas', nome: 'Bombonas', sobre: 'Aquosos; sólidos contaminados.' },
    { id: 'pia', nome: 'Pia', sobre: 'Nada daqui vai para ela.' },
  ];
  const QUADROS = dados.quadros.itens.map((q) => ({ id: q.alvo, nome: `Quadro: ${q.titulo}` }));
  const paraObjeto = (a: string): string =>
    a.startsWith('residuo-') ? 'bombonas' : a === 'copo-bastao' ? 'bastao' : a.startsWith('pf-') ? 'aparelho-pf' : a.startsWith('chapa') ? 'chapa' : ['kitassato', 'vacuo'].includes(a) ? 'buchner' : ['display', 'tara', 'porta', 'prato', 'produto'].includes(a) ? 'balanca' : a;
  const cenaNome = (id: string) => (id === 'bombonas' ? 'residuo-ácidos/bases aquosos' : id);
  const objetoSel = $derived(sel ? (OBJETOS.find((o) => o.id === paraObjeto(sel)) ?? null) : null);
  const MARGEM: Record<string, number> = { balanca: 1.8, 'aparelho-pf': 2, chapa: 2.4, 'erlenmeyer-a': 3, 'erlenmeyer-b': 3, funil: 3.4, chaleira: 2.4, buchner: 2.6, 'banho-gelo': 2.4, bastao: 2.6, 'res-papel': 3, 'res-mae': 3, pia: 2.2, 'residuo-ácidos/bases aquosos': 2.4 };
  const ROT_ETAPA: Record<string, string[]> = { 'pf-bruto': ['pf'], agua: ['erlenmeyer-a'], carvao: ['erlenmeyer-a'], filtrar: ['erlenmeyer-a'], resfriar: ['erlenmeyer-b'], buchner: ['erlenmeyer-b'], secar: ['balanca'], 'pf-final': ['pf'], residuos: [] };
  const ROT_OBJ: Record<string, string> = { 'aparelho-pf': 'pf', 'erlenmeyer-a': 'erlenmeyer-a', 'erlenmeyer-b': 'erlenmeyer-b', balanca: 'balanca' };
  $effect(() => cena?.mostrarRotulos(rotulosDaVez(b, objetoSel?.id, ROT_ETAPA, ROT_OBJ)));

  // ---------- demonstração narrada ----------
  const DEMO: Record<string, { legenda: string; cam: string }> = {
    fichas: { cam: 'frasco-bruto', legenda: 'A acetanilida é nociva se ingerida. O perigo maior aqui é a água fervendo.' },
    'pf-bruto': { cam: 'aparelho-pf', legenda: 'O sólido bege começa a derreter perto de 105 °C e só termina em 111. Puro, fundiria a 114, quase de uma vez.' },
    agua: { cam: 'erlenmeyer-a', legenda: 'Água fervente aos poucos, até a acetanilida sumir: uns 90 mL, mais uma folga pequena. Os grãos que ficam são areia.' },
    carvao: { cam: 'erlenmeyer-a', legenda: 'Fora da chapa e sem ferver, entra o carvão. Fervendo, a solução transbordaria.' },
    ferver: { cam: 'erlenmeyer-a', legenda: 'De volta à chapa. O corante gruda no carvão.' },
    filtrar: { cam: 'funil', legenda: 'Funil quente e papel pregueado, para passar tudo antes de esfriar. Carvão e areia ficam no papel.' },
    esfriar: { cam: 'erlenmeyer-b', legenda: 'Devagar, na bancada. Chega a 20 °C e continua límpida: falta um começo.' },
    raspar: { cam: 'erlenmeyer-b', legenda: 'Um risco no vidro, e os cristais aparecem. Só depois vem o gelo.' },
    buchner: { cam: 'buchner', legenda: 'O vácuo puxa a água-mãe. Um pouco de água gelada tira o resto dela.' },
    secar: { cam: 'balanca', legenda: 'Secos, os cristais pesam pouco mais de 4 g. O que falta ficou, quase todo, na água fria.' },
    'pf-final': { cam: 'aparelho-pf', legenda: 'Agora funde entre 113 e 114 °C, numa faixa estreita. Está puro.' },
    residuos: { cam: 'bombonas', legenda: 'Papel nos sólidos, água-mãe nos aquosos.' },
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
  function agua(liga: boolean) {
    if (ocupado || !b.verter(liga) || !liga) return;
    jan.limpar();
    painel = 'curva';
    jan.verVisao('chapa');
  }
  function moverA(para: 'chapa' | 'bancada') {
    if (ocupado) return;
    if (!b.moverA(para)) { cena?.arrumar(); return; }
    jan.limpar();
    jan.verVisao('chapa');
  }
  async function carvao() {
    if (ocupado || !b.porCarvao()) return;
    await mover('chapa', () => cena?.porCarvao(b.transbordada > 0));
  }
  async function aquecerFunil() {
    if (ocupado || !b.aquecerFunil()) return;
    await mover('filtro', () => cena?.aquecerFunil());
  }
  async function filtrar() {
    if (ocupado) return;
    if (!b.filtrar()) { cena?.arrumar(); return; }
    const f = b.filtrado!;
    await mover('filtro', () => cena?.filtrar(f.limpo ? 'carvao' : 'areia', f.papel + f.semDissolver, !f.limpo));
  }
  function esfriar(onde: 'bancada' | 'gelo') {
    if (ocupado) return;
    if (!b.resfriar(onde)) { cena?.arrumar(); return; }
    jan.limpar();
    jan.verVisao('gelo');
  }
  async function raspar() {
    if (ocupado || !b.raspar()) return;
    await mover('gelo', () => cena?.raspar());
  }
  async function filtrarFrio() {
    if (ocupado) return;
    if (!b.filtrarFrio()) { cena?.arrumar(); return; }
    await mover('buchner', () => cena?.filtrarFrio(b.produto / AC, !b.filtrado!.limpo));
  }
  async function noFunil(ok: boolean, s: number) {
    if (ok) await mover('buchner', () => cena?.passarNoFunil(s));
  }
  async function pesar() {
    if (ocupado || !b.pesar()) return;
    await mover(null, () => { void cena?.focarObjeto('balanca', 1.8); return cena?.pesar(0.35 + (0.65 * b.produto) / AC, !b.filtrado!.limpo); });
  }
  async function medir() {
    if (ocupado) return;
    const f = b.medirPF();
    if (!f) return;
    await mover('pf', () => cena?.rampaPf(f.ini, f.fim));
    painel = 'fusao';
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
        <button type="button" class="mini" aria-pressed={painel === 'curva'} onclick={() => alternar('curva')}>Solubilidade</button>
        <button type="button" class="mini" aria-pressed={painel === 'fusao'} onclick={() => alternar('fusao')}>Fusão</button>
        <button type="button" class="mini" aria-pressed={painel === 'balanco'} onclick={() => alternar('balanco')}>Cada grama</button>
        <button type="button" class="mini" aria-pressed={painel === 'lupa'} onclick={() => alternar('lupa')}>Lupa</button>
      </div>
    </div>

    {#if b.vertendo && b.modo !== 'demonstracao'}<button type="button" class="botao botao-principal parar" class:ao-lado={painel !== null} onclick={() => agua(false)}>Parar a água ({fmt(b.V, 0)} mL)</button>{/if}
    {#if b.mensagem && !ocupado}<p class={`msg ${b.mensagem.tipo}`} class:ao-lado={painel !== null} role="status">{b.mensagem.texto}</p>{/if}

    {#if objetoSel && b.modo !== 'demonstracao'}
      {@const id = objetoSel.id}
      <JanelaDoObjeto {jan} objeto={objetoSel}>
        {#if id === 'frasco-bruto'}
          <p class="legenda"><a href={link.url} target="_blank" rel="noopener">Acetanilida: ficha GHS no PubChem</a>. {link.frases}.</p>
        {/if}
        <div class="botoes">
          {#if id === 'frasco-bruto'}
            {#if !b.fichasLidas}<button type="button" class="botao botao-principal" onclick={() => { b.lerFichas(); void jan.escolher(id); }}>Li a ficha e vou usar EPI</button>
            {:else}<button type="button" class="botao botao-secundario" aria-pressed={painel === 'fusao'} onclick={() => (painel = 'fusao')}>Ver a fusão</button>{/if}
          {:else if id === 'aparelho-pf'}
            <button type="button" class="botao botao-principal" disabled={ocupado} onclick={medir}>{b.pfBruto ? 'Medir os cristais' : 'Medir o sólido bruto'}</button>
          {:else if id === 'chaleira'}
            <button type="button" class="botao botao-principal" disabled={ocupado || b.ondeA === 'vazio'} onclick={() => agua(true)}>Verter no Erlenmeyer</button>
            <button type="button" class="botao botao-secundario" disabled={ocupado || !!b.filtrado} onclick={aquecerFunil}>Aquecer o funil</button>
          {:else if id === 'erlenmeyer-a' || id === 'chapa'}
            {#if b.ondeA === 'vazio'}<p class="legenda">Vazio: a solução já passou pelo funil.</p>
            {:else}
              <p class="mono">{fmt(b.V, 0)} mL · {fmt(b.T, 0)} °C{b.carvao ? ' · com carvão' : ''}</p>
              {#if b.ondeA === 'chapa'}
                <button type="button" class="botao botao-secundario" disabled={ocupado} onclick={() => moverA('bancada')}>Tirar da chapa</button>
                <button type="button" class="botao botao-principal" disabled={ocupado || !b.V} onclick={filtrar}>Filtrar a quente</button>
              {:else}<button type="button" class="botao botao-principal" disabled={ocupado} onclick={() => moverA('chapa')}>Voltar à chapa</button>{/if}
            {/if}
          {:else if id === 'frasco-carvao'}
            <button type="button" class="botao botao-principal" disabled={ocupado || b.carvao} onclick={carvao}>Pôr o carvão</button>
          {:else if id === 'funil'}
            <button type="button" class="botao botao-principal" disabled={ocupado || !!b.filtrado || b.funilQuente} onclick={aquecerFunil}>Aquecer com água fervente</button>
          {:else if id === 'erlenmeyer-b' || id === 'banho-gelo'}
            {#if !b.filtrado || b.ondeB === 'vazio'}<p class="legenda">{b.torta ? 'Vazio: os cristais estão no Büchner.' : 'Espera o filtrado quente.'}</p>
            {:else if b.ondeB === 'gelo'}<button type="button" class="botao botao-principal" disabled={ocupado} onclick={filtrarFrio}>Verter no Büchner</button>
            {:else}
              {#if !b.frio}<button type="button" class="botao botao-secundario" disabled={ocupado} onclick={() => esfriar('bancada')}>Deixar na bancada</button>{/if}
              <button type="button" class="botao botao-secundario" disabled={ocupado} onclick={() => esfriar('gelo')}>Levar ao gelo</button>
            {/if}
          {:else if id === 'bastao'}
            <button type="button" class="botao botao-principal" disabled={ocupado} onclick={raspar}>Raspar o vidro</button>
          {:else if id === 'buchner'}
            {#if !b.torta}<p class="legenda">Espera os cristais.</p>
            {:else if naBalanca}<p class="legenda">Os cristais estão na balança.{#if b.pesagem?.umido} Molhados.{/if}</p>
              {#if b.pesagem?.umido}<button type="button" class="botao botao-principal" disabled={ocupado} onclick={() => void noFunil(b.secar(), 1.8)}>Voltar ao funil e secar</button>{/if}
            {:else}
              {#if !b.lavagem}
                <button type="button" class="botao botao-secundario" disabled={ocupado} onclick={() => void noFunil(b.lavar('gelada'), 1.4)}>Lavar com {SIM.lavagem_mL} mL gelados</button>
                <button type="button" class="botao botao-secundario" disabled={ocupado} onclick={() => void noFunil(b.lavar('quente'), 1.4)}>Lavar com {SIM.lavagem_quente_mL} mL quentes</button>
              {/if}
              <button type="button" class="botao botao-secundario" disabled={ocupado || b.seco >= 1} onclick={() => void noFunil(b.secar(), 1.8)}>{b.seco >= 1 ? 'Secos' : 'Secar com ar'}</button>
            {/if}
          {:else if id === 'balanca'}
            <button type="button" class="botao botao-principal" disabled={ocupado || !b.torta} onclick={pesar}>Pesar os cristais</button>
          {:else if (id === 'res-papel' && recolher && !b.papelFora) || (id === 'res-mae' && recolher && !b.maeFora)}
            <div class="botoes" role="group" aria-label="Destino do resíduo">
              <span class="legenda">Levar para:</span>
              {#each DESTINOS as t}<button type="button" class="mini" onclick={() => b.descartar(id === 'res-papel' ? 'papel' : 'mae', t.id)}>{t.nome}</button>{/each}
            </div>
          {:else if id.startsWith('res-')}
            <p class="legenda">Nada para recolher agora.</p>
          {:else if id === 'bombonas'}
            <p class="legenda">No fim, arraste o papel e a água-mãe até a bombona certa.</p>
          {/if}
        </div>
      </JanelaDoObjeto>
    {/if}
  </div>
  {#if painel}
    <div class="lupa-fixa">
      {#if painel === 'curva'}<CurvaRecristalizacao {b} />{:else if painel === 'fusao'}<FusaoRecristalizacao {b} />{:else if painel === 'balanco'}<BalancoRecristalizacao {b} />{:else}<LupaRecristalizacao {b} />{/if}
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
  <p class="legenda">Peças genéricas, sem marca, em escala aproximada; aquecer, esfriar e secar correm acelerados. Arraste os frascos de um lugar ao outro e o bastão até o vidro. Arraste o fundo para girar a câmera.</p>
</div>

<style>
  /* largura fixa e contorno no lugar da borda: medida arredondada quebrava o texto e cortava o botão */
  .palco :global(.acoes) { width: min(22rem, calc(100% - 16px)); border-width: 0; outline: var(--borda-fina) solid var(--borda); }
  .palco .msg.msg { top: auto; bottom: var(--espaco-3); left: var(--espaco-2); right: var(--espaco-2); transform: none; width: fit-content; max-width: 34rem; margin-inline: auto; }
  @media (min-width: 60.01rem) { .palco .msg.ao-lado { left: 20.5rem; margin-inline: 0; } }
  .parar { position: absolute; z-index: 3; left: 0; right: 0; bottom: var(--espaco-3); width: fit-content; margin-inline: auto; }
  @media (min-width: 60.01rem) { .parar.ao-lado { left: 20rem; } }
  .moldura { position: relative; }
  .lupa-fixa { position: absolute; z-index: 2; left: var(--espaco-2); bottom: var(--espaco-2); width: 19rem; padding: var(--espaco-2); background: var(--superficie); border: var(--borda-fina) solid var(--destaque); border-radius: var(--raio-md); }
  @media (max-width: 60rem) { .lupa-fixa { position: static; width: auto; max-width: 26rem; margin: var(--espaco-2) auto 0; } }
</style>
