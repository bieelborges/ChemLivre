<script lang="ts">
  // ============================================================
  // Bancada3DBradford.svelte — a bancada 3D da dosagem de proteínas.
  // Liga o MOTOR (src/lab/motor/dosagem-de-proteinas.svelte.ts) à CENA (src/lab/cena/cenaBradford.ts).
  // Gestos centrais: girar a micropipeta, trocar a ponteira, deixar o tempo passar e arrastar a reta.
  // ============================================================
  import { onMount } from 'svelte';
  import dados from '../../../data/lab/dosagem-de-proteinas.json';
  import { criarCenaBradford, type Casa, type CenaBradford, type CubetaVis, type EstadoCena } from '../../../lab/cena/cenaBradford';
  import { SIM, TRATAMENTOS, type BancadaBradford, type Cubeta } from '../../../lab/motor/dosagem-de-proteinas.svelte';
  import { corBradford } from '../../../lab/modelos/bradford';
  import { corDoComprimentoDeOnda } from '../../../lab/modelos/cor';
  import { fmt } from '../../../lab/formato';
  import { JanelaAcoes, rotulosDaVez } from '../../../lab/tela/janelaAcoes.svelte';
  import { Demonstracao } from '../../../lab/tela/demonstracao';
  import GraficoBradford from './GraficoBradford.svelte';
  import GradeBradford from './GradeBradford.svelte';
  import LupaBradford from './LupaBradford.svelte';
  import JanelaDoObjeto from './JanelaDoObjeto.svelte';
  import ReprodutorDemonstracao from './ReprodutorDemonstracao.svelte';
  import Regua from '../../visuais/Regua.svelte';
  import './bancada3d.css';

  let { b, aoQuadro }: { b: BancadaBradford; aoQuadro: (alvo: string) => void } = $props();

  const reduz = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const links = dados.reagentes_seguranca.lista;
  const ficha: Record<string, number[]> = { 'frasco-reagente': [0, 1] };

  let palco: HTMLDivElement;
  let cena = $state<CenaBradford | null>(null);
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
  let painel = $state<'grafico' | 'lupa' | null>(null);
  let ocupado = $state(false);
  let rep: { parar: (reiniciar?: boolean) => void } | undefined = $state();

  onMount(() => {
    try {
      cena = criarCenaBradford(palco);
    } catch {
      erro = 'Este aparelho não conseguiu abrir o 3D (WebGL). O roteiro, os quadros e a discussão continuam abaixo.';
      return;
    }
    const c = cena;
    c.aoTocar((a) => jan.escolher(a));
    c.anticolisaoRotulos([]);
    c.aoArrastarLambda((p) => mudarLambda(b.lambdaNm + 5 * p));
    c.aoGirarPipeta((p) => b.girarPipeta(b.volume + SIM.passo_uL * p));
    c.aoSoltarResiduo((_item, destino) => b.destinar(destino));
    return () => c.destruir();
  });

  // ---------- motor → cena ----------
  const vis = (c: Cubeta | null): CubetaVis | undefined => (!c || b.destino ? undefined : { cheia: true, cor: c.minutos === null ? '#eef3f8' : corBradford(c.c, c.minutos), forte: c.minutos !== null });
  const NOME_PONTEIRA = { bsa2: 'BSA 2 mg/mL', bsa: 'BSA 0,5 mg/mL', amostra: 'amostra', diluida: 'amostra diluída' };
  const corado = $derived(b.cubetas.some((c) => c.minutos !== null));
  const estado = $derived<EstadoCena>({
    niveis: { bsa: b.padraoPronto ? 0.6 : 0.66, agua: 0.85 - 0.03 * b.cubetas.length, amostra: 0.7 - 0.04 * b.cubetas.filter((c) => c.tipo !== 'padrao').length, reagente: b.minutos !== null ? 0.6 : 0.8 },
    padroes: b.padroes.map((c) => vis(c)).filter((v) => !!v),
    amostra: vis(b.amostra), diluida: vis(b.diluida),
    branco: { cheia: b.padraoPronto && !b.destino, cor: corado && b.tipoBranco === 'reagente' ? corBradford(0) : '#eef3f8', forte: corado && b.tipoBranco === 'reagente' },
    volume_uL: b.volume,
    ponteira: b.ponteira ? NOME_PONTEIRA[b.ponteira] : '',
    tubos: [b.padraoPronto, b.diluida !== null],
    minutos: b.minutos,
    niveisBombonas: { aquoso: b.destino ? 0.35 : 0.1, organico: 0.1 },
  });
  $effect(() => cena?.aplicar(estado));
  $effect(() => cena?.definirArrastaveis(b.resultado && !b.destino ? ['estante'] : []));
  $effect(() => cena?.aparelho.setLambda(b.lambdaNm, corDoComprimentoDeOnda(b.lambdaNm)));
  let brancoDentro = $state(false);
  let dentro = $state<number | null>(null);
  const leitura = $derived.by((): { T: number; A: number } | null => {
    if (!b.zeroFeito) return null;
    const a = dentro !== null ? b.cubetas[dentro]?.a : null;
    if (a != null) return { T: 10 ** -a, A: a };
    return brancoDentro ? { T: b.brancoFeito ? 1 : 1 - SIM.perda_reflexao, A: b.brancoFeito ? 0 : -Math.log10(1 - SIM.perda_reflexao) } : { T: 0, A: 9.999 };
  });
  $effect(() => cena?.aparelho.setLeitura(leitura, 'ajuste 0% T'));
  $effect(() => cena?.aparelho.setCubeta(brancoDentro || dentro !== null, leitura?.T ?? 1));

  let geracaoVista = 0;
  $effect(() => {
    if (b.geracao === geracaoVista) return;
    geracaoVista = b.geracao;
    painel = null; brancoDentro = false; dentro = null;
    cena?.arrumar();
    jan.limpar();
  });
  // o gráfico abre quando há o que arrastar nele e sai na hora de descartar
  $effect(() => { if (['ler', 'reta', 'resultado'].includes(b.atual.id) && !b.concluido) painel = 'grafico'; });
  $effect(() => { if (b.atual.id === 'residuos') painel = null; });

  // ---------- tutorial: objeto da vez ----------
  const proximo = $derived.by((): string | null => {
    if (b.concluido) return null;
    const pipeta = b.ponteiraSuja ? 'ponteiras' : 'micropipeta';
    switch (b.atual.id) {
      case 'fichas': case 'reagente': return 'frasco-reagente';
      case 'padrao': case 'serie': case 'amostra': return pipeta;
      case 'esperar': return 'cronometro';
      case 'aparelho': return b.lambdaNm !== SIM.lambda_nm ? 'lambda' : !b.zeroFeito ? 'zero' : 'cem';
      case 'ler': case 'residuos': return 'estante';
      case 'diluir': return b.tarefa === 'diluir' ? pipeta : b.semCorante.length ? 'frasco-reagente' : (b.minutos ?? 0) < 10 ? 'cronometro' : 'estante';
      default: return null;
    }
  });
  const guiado = $derived(b.modo === 'tutorial' || b.modo === 'demonstracao' || b.ajudaVisivel);
  $effect(() => cena?.destacar(guiado && proximo ? proximo : null));
  const dica = $derived.by((): string => {
    const troca = 'Toque na caixa de ponteiras e pegue uma nova.';
    switch (b.atual.id) {
      case 'fichas': return 'Toque no frasco do reagente e confirme a leitura das fichas.';
      case 'padrao': return 'Arraste a micropipeta até 50 µL e leve a BSA ao tubo.';
      case 'serie': return b.ponteiraSuja ? troca : `Gire a micropipeta e pipete os padrões: ${b.padroes.length} de 5.`;
      case 'amostra': return b.ponteiraSuja ? troca : 'Volte a 50 µL e pipete a amostra.';
      case 'reagente': return 'Toque no reagente, faça a previsão e junte o corante.';
      case 'esperar': return 'Toque no cronômetro e arraste o tempo até 10 minutos.';
      case 'aparelho': return b.lambdaNm !== SIM.lambda_nm ? 'Arraste o botão de λ até 595 nm.' : !b.zeroFeito ? 'Toque no botão da esquerda: 0% T, sem cubeta.' : 'Toque no botão da direita: 100% T com o branco.';
      case 'ler': return 'Toque na estante e leia as cubetas.';
      case 'reta': return 'No gráfico, arraste a ponta da reta até os padrões.';
      case 'diluir': return b.tarefa === 'diluir' ? (b.ponteiraSuja ? troca : 'A amostra saiu da faixa. Gire a micropipeta e escolha quanto diluir.') : b.semCorante.length ? 'Junte o reagente à cubeta nova.' : (b.minutos ?? 0) < 10 ? 'Mais 10 minutos no cronômetro.' : 'Leia a cubeta nova.';
      case 'resultado': return 'No gráfico, arraste o marcador até a altura da amostra.';
      case 'residuos': return 'Arraste a estante até a bombona de ácidos e bases.';
      default: return '';
    }
  });

  // ---------- objetos ----------
  const OBJETOS = [
    { id: 'frasco-bsa', nome: 'BSA', sobre: 'Albumina de soro bovino, 2 mg/mL: o padrão.' },
    { id: 'frasco-agua', nome: 'Água', sobre: 'Completa 800 µL em cada cubeta, antes do reagente.' },
    { id: 'frasco-amostra', nome: 'Amostra', sobre: 'Solução de albumina. Quanto há nela é o que vamos medir.' },
    { id: 'frasco-reagente', nome: 'Reagente', sobre: 'Azul de Coomassie G-250 em ácido fosfórico e metanol. Mancha pele e roupa.' },
    { id: 'tubos', nome: 'Tubos de diluição', sobre: 'Aro azul: BSA 0,5 mg/mL. Aro verde: amostra diluída. Cabem 200 µL em cada um.' },
    { id: 'ponteiras', nome: 'Ponteiras', sobre: 'Uma nova a cada líquido diferente.' },
    { id: 'micropipeta', nome: 'Micropipeta', sobre: 'Até 200 µL. Arraste para girar o volume.' },
    { id: 'estante', nome: 'Cubetas', sobre: 'Na frente, padrões e amostra; atrás, o branco. 1000 µL cada.' },
    { id: 'cronometro', nome: 'Cronômetro', sobre: 'A cor leva 10 minutos para se firmar.' },
    { id: 'lambda', nome: 'Seletor de λ', sobre: 'Arraste para escolher a luz que atravessa a cubeta.' },
    { id: 'zero', nome: 'Botão 0% T', sobre: 'Ajusta o zero sem cubeta, com o feixe bloqueado.' },
    { id: 'cem', nome: 'Botão 100% T', sobre: 'Ajusta o branco: tudo, menos a proteína.' },
    { id: 'mostrador', nome: 'Mostrador', sobre: 'Absorbância em 595 nm.' },
    { id: 'aparelho', nome: 'Espectrofotômetro', sobre: 'Feixe único, o mesmo da bancada do cobalto.' },
    { id: 'bombonas', nome: 'Bombonas', sobre: 'Ácidos e bases aquosos e orgânicos não halogenados.' },
    { id: 'pia', nome: 'Pia', sobre: 'Destino errado para o corante ácido.' },
  ];
  const QUADROS = dados.quadros.itens.map((q) => ({ id: q.alvo, nome: `Quadro: ${q.titulo}` }));
  const paraObjeto = (a: string): string => (a === 'compartimento' ? 'aparelho' : a.startsWith('residuo-') ? 'bombonas' : a);
  const cenaNome = (id: string) => (id === 'bombonas' ? 'residuo-orgânico não halogenado' : id);
  const objetoSel = $derived(sel ? (OBJETOS.find((o) => o.id === paraObjeto(sel)) ?? null) : null);
  const MARGEM: Record<string, number> = { aparelho: 1.5, lambda: 7, zero: 6, cem: 6, mostrador: 2.6, estante: 2, micropipeta: 1.9, ponteiras: 3, tubos: 3.4, cronometro: 3.4, pia: 2.2, 'residuo-orgânico não halogenado': 2.4 };
  const ROT_ETAPA: Record<string, string[]> = { padrao: ['pip'], serie: ['pip', 'est'], amostra: ['pip'], diluir: ['pip'] };
  const ROT_OBJ: Record<string, string> = { micropipeta: 'pip', ponteiras: 'pip', estante: 'est' };
  $effect(() => cena?.mostrarRotulos(rotulosDaVez(b, objetoSel?.id, ROT_ETAPA, ROT_OBJ)));

  // ---------- demonstração narrada ----------
  const DEMO: Record<string, { legenda: string; cam: string }> = {
    fichas: { cam: 'frasco-reagente', legenda: 'Primeiro, as fichas. O reagente leva ácido fosfórico e metanol, e mancha a pele. Óculos, jaleco e luvas.' },
    padrao: { cam: 'micropipeta', legenda: 'Giramos a micropipeta para 50 µL de BSA e completamos com 150 µL de água. De 2 passamos a 0,5 mg/mL.' },
    ponteira: { cam: 'ponteiras', legenda: 'Ponteira nova. Um resto da BSA concentrada estragaria o primeiro padrão.' },
    serie: { cam: 'estante', legenda: 'Cinco cubetas, de 10 a 50 µL. Com o volume final de 1000 µL, vão de 5 a 25 µg/mL.' },
    amostra: { cam: 'estante', legenda: 'Outra ponteira, e 50 µL da amostra.' },
    reagente: { cam: 'estante', legenda: 'O corante entra em todas de uma vez. Era castanho; onde há proteína, fica azul.' },
    esperar: { cam: 'cronometro', legenda: 'Dez minutos. Antes disso a cor ainda está subindo.' },
    aparelho: { cam: 'aparelho', legenda: 'Em 595 nm só o corante preso conta bem. O branco leva água e reagente, para descontar a cor do próprio reagente.' },
    ler: { cam: 'mostrador', legenda: 'Lemos os padrões e a amostra. A amostra passou de 1,2 de absorbância.' },
    reta: { cam: 'aparelho', legenda: 'A reta passa pelos cinco padrões. A amostra ficou acima do último, onde a curva já deita: a reta não vale lá.' },
    diluir: { cam: 'micropipeta', legenda: 'Diluímos a amostra: 50 µL em 200, quatro vezes. Depois, outra cubeta com corante.' },
    reler: { cam: 'estante', legenda: 'Mais dez minutos e nova leitura. Agora a amostra cai no meio dos padrões.' },
    resultado: { cam: 'aparelho', legenda: 'Pela reta, voltamos da cor à concentração. Depois desfazemos as diluições: vezes 20 e vezes 4.' },
    residuos: { cam: 'bombonas', legenda: 'O corante está em ácido: bombona de ácidos e bases. Nada na pia.' },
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
  const mudarLambda = (nm: number) => b.ajustarLambda(Math.min(625, Math.max(340, Math.round(nm / 5) * 5)));
  function zero() {
    if (ocupado) return;
    cena?.aparelho.girarZero();
    b.fazerZero();
  }
  async function cem() {
    if (ocupado || !cena || !b.zeroFeito || b.lambdaNm !== SIM.lambda_nm || (b.tipoBranco === 'reagente' && !corado)) { if (!ocupado) b.fazerBranco(); return; }
    ocupado = true;
    try {
      await cena.levar({ serie: 'branco', k: 0 }, true);
      brancoDentro = true;
      cena.aparelho.girarCem();
      b.fazerBranco();
      await quadros(700, () => {});
      brancoDentro = false;
      await cena.levar({ serie: 'branco', k: 0 }, false);
    } finally { ocupado = false; }
  }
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
  const casaDe = (c: Cubeta): Casa => ({ serie: c.tipo, k: c.tipo === 'padrao' ? b.padroes.findIndex((p) => p.volume === c.volume) : 0 });
  async function pipetarUma() {
    if (ocupado) return;
    const t = b.tarefa, v = b.volume;
    if (!b.pipetar() || !cena) return;
    ocupado = true;
    try {
      if (t === 'padrao') await cena.pingarTubo(0);
      else if (t === 'diluir') { await cena.pingarTubo(1); await cena.pingar({ serie: 'diluida', k: 0 }); }
      else await cena.pingar(t === 'amostra' ? { serie: 'amostra', k: 0 } : { serie: 'padrao', k: Math.max(0, b.padroes.findIndex((c) => c.volume === v)) });
    } finally { ocupado = false; }
  }
  async function ponteiraNova() {
    if (ocupado) return;
    const tinha = b.ponteira !== null;
    b.trocarPonteira();
    if (!tinha || !cena) return;
    ocupado = true;
    try { await cena.pegarPonteira(); } finally { ocupado = false; }
  }
  async function corar() {
    if (ocupado) return;
    const casas = b.semCorante.map(casaDe);
    if (b.motivoSemReagente || !cena) { b.porReagente(); return; }
    ocupado = true;
    const g = b.geracao;
    jan.verVisao('leitura');
    try { await cena.corar(corado ? casas : [{ serie: 'branco', k: 0 }, ...casas]); if (g === b.geracao) b.porReagente(); } finally { ocupado = false; }
  }
  async function medir(k: number) {
    if (ocupado) return;
    if (b.motivoSemLeitura(b.cubetas[k]) || !cena) { b.ler(k); return; }
    ocupado = true;
    const g = b.geracao, casa = casaDe(b.cubetas[k]);
    try {
      await cena.levar(casa, true);
      if (g !== b.geracao) return;
      b.ler(k);
      dentro = k;
      await quadros(600, () => {});
      dentro = null;
      if (g === b.geracao) await cena.levar(casa, false);
    } finally { ocupado = false; dentro = null; }
  }
  async function medirResto() {
    const g = b.geracao;
    for (let k = 0; k < b.cubetas.length && g === b.geracao; k++) if (!b.motivoSemLeitura(b.cubetas[k])) await medir(k);
  }
  const alternar = (p: 'grafico' | 'lupa') => (painel = painel === p ? null : p);
  const fmtFator = (v: number) => { const f = SIM.tubo_uL / v; return fmt(f, f % 1 ? 1 : 0); };
  const ROTULO_TAREFA = { padrao: 'Levar a BSA ao tubo', serie: 'Pipetar um padrão', amostra: 'Pipetar a amostra', diluir: 'Diluir e pôr na cubeta' };
  const CONTA = $derived(
    b.tarefa === 'padrao' ? `${b.volume} µL em ${SIM.tubo_uL} → ${fmt((SIM.bsa_estoque_mg_mL * b.volume) / SIM.tubo_uL, 2)} mg/mL`
      : b.tarefa === 'serie' ? `${b.volume} µL → ${fmt(b.volume * SIM.bsa_padrao_mg_mL, 1)} µg/mL na cubeta`
      : b.tarefa === 'diluir' ? `${b.volume} µL em ${SIM.tubo_uL} → ${fmtFator(b.volume)} vezes mais diluída` : `${b.volume} µL`,
  );
  const marcas = $derived(b.tarefa === 'serie' ? SIM.padroes_uL : b.tarefa === 'diluir' ? [] : b.tarefa ? [50] : []);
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
        <button type="button" class="mini" aria-pressed={painel === 'lupa'} onclick={() => alternar('lupa')}>Lupa</button>
      </div>
    </div>

    {#if b.mensagem}<p class={`msg ${b.mensagem.tipo}`} class:ao-lado={painel !== null} role="status">{b.mensagem.texto}</p>{/if}

    {#if objetoSel && b.modo !== 'demonstracao'}
      {@const id = objetoSel.id}
      <JanelaDoObjeto {jan} objeto={objetoSel}>
        {#each b.fichasLidas && b.semCorante.length ? [] : (ficha[id] ?? []) as k}
          <p class="legenda"><a href={links[k].url} target="_blank" rel="noopener">{links[k].nome}: ficha GHS no PubChem</a>. {links[k].frases}.</p>
        {/each}
        {#if id === 'estante' && !b.destino}<GradeBradford {b} ler={medir} {ocupado} />{/if}
        <div class="botoes">
          {#if ficha[id] !== undefined && !b.fichasLidas}
            <button type="button" class="botao botao-principal" onclick={() => b.lerFichas()}>Li as fichas e vou usar EPI</button>
          {/if}
          {#if id === 'frasco-reagente'}
            {#if b.fichasLidas && b.montada && b.semCorante.length > 0 && b.previsao === null}<GradeBradford {b} ler={medir} {ocupado} />{/if}
            {#if b.fichasLidas}<button type="button" class="botao" class:botao-principal={!b.motivoSemReagente} class:botao-secundario={!!b.motivoSemReagente} disabled={ocupado} onclick={corar}>{b.montada && !b.semCorante.length ? 'Corante já posto ✓' : 'Juntar 200 µL a cada cubeta'}</button>{/if}
          {:else if id === 'ponteiras'}
            <p class="mono">agora: {b.ponteira ? `com ${NOME_PONTEIRA[b.ponteira]}` : 'nova'}</p>
            <button type="button" class="botao" class:botao-principal={b.ponteira !== null} class:botao-secundario={b.ponteira === null} disabled={ocupado || b.ponteira === null} onclick={ponteiraNova}>Trocar a ponteira</button>
          {:else if id === 'micropipeta'}
            <p class="mono">{CONTA}</p>
            <div class="regua"><Regua valor={b.volume} min={SIM.volume_min_uL} max={SIM.volume_max_uL} passo={SIM.passo_uL} {marcas} rotulo="Volume da micropipeta" falado={(v) => `${v} microlitros`} onmudou={(v) => b.girarPipeta(v)} /></div>
            {#if b.ponteiraSuja}<p class="legenda">Ponteira com {b.ponteira ? NOME_PONTEIRA[b.ponteira] : ''}.</p><button type="button" class="botao botao-secundario" disabled={ocupado} onclick={ponteiraNova}>Trocar a ponteira</button>{/if}
            <button type="button" class="botao" class:botao-principal={!!b.tarefa} class:botao-secundario={!b.tarefa} disabled={ocupado || !b.tarefa} onclick={pipetarUma}>{b.tarefa ? ROTULO_TAREFA[b.tarefa] : 'Nada a pipetar agora'}</button>
            {#if b.tarefa === 'serie' && b.padroes.length > 0}<button type="button" class="botao botao-secundario" disabled={ocupado} onclick={() => b.pipetarResto()}>Completar os padrões</button>{/if}
          {:else if id === 'cronometro'}
            {#if b.minutos === null}<p class="legenda">Começa a contar quando o corante entra.</p>{:else}
              <p class="mono">{b.minutos} min (o tempo só anda para a frente)</p>
              <div class="regua"><Regua valor={b.minutos} min={0} max={SIM.tempo_max_min} passo={SIM.passo_tempo_min} marcas={[10]} rotulo="Tempo de espera" falado={(v) => `${v} minutos`} onmudou={(v) => b.esperar(v)} /></div>
            {/if}
          {:else if id === 'estante'}
            {#if b.resultado && !b.destino}
              <div class="botoes" role="group" aria-label="Destino das cubetas">
                <span class="legenda">Destino:</span>
                {#each TRATAMENTOS as t}<button type="button" class="mini" onclick={() => b.destinar(t.id)}>{t.nome}</button>{/each}
              </div>
            {:else if b.aparelhoPronto && b.faltaLer.length > 0}
              <button type="button" class="botao botao-secundario" disabled={ocupado} onclick={medirResto}>{ocupado ? 'Lendo…' : 'Ler as que faltam'}</button>
            {/if}
            {#if b.erros.some((e) => ['ponteira', 'cedo', 'brancoAgua'].includes(e)) && !b.destino}<button type="button" class="botao botao-secundario" disabled={ocupado} onclick={() => b.novasCubetas()}>Descartar e refazer</button>{/if}
          {:else if id === 'lambda'}
            <p class="mono">{b.lambdaNm} nm</p>
            <div class="regua"><Regua valor={b.lambdaNm} min={340} max={625} passo={5} marcas={[SIM.lambda_nm]} rotulo="Comprimento de onda" falado={(v) => `${v} nanômetros`} onmudou={mudarLambda} /></div>
          {:else if id === 'zero'}
            <button type="button" class="botao botao-principal" disabled={b.zeroFeito} onclick={zero}>{b.zeroFeito ? '0% T ajustado ✓' : 'Ajustar 0% T'}</button>
          {:else if id === 'cem'}
            <button type="button" class="botao botao-principal" disabled={b.brancoFeito || ocupado} onclick={cem}>{b.brancoFeito ? '100% T ajustado ✓' : 'Pôr o branco e ajustar 100% T'}</button>
            {#if b.modo !== 'tutorial' && !b.brancoFeito}<button type="button" class="botao botao-secundario" onclick={() => b.trocarBranco(b.tipoBranco === 'agua' ? 'reagente' : 'agua')}>{b.tipoBranco === 'agua' ? 'Voltar ao branco com reagente' : 'Usar água pura como branco'}</button>{/if}
          {:else if id === 'mostrador' || id === 'aparelho'}
            <p class="mono">{b.ultima?.a != null ? `última: A = ${fmt(b.ultima.a, 3)}` : b.aparelhoPronto ? 'zerado em 595 nm' : 'falta zerar'}</p>
            <button type="button" class="botao botao-secundario" aria-pressed={painel === 'grafico'} onclick={() => alternar('grafico')}>{painel === 'grafico' ? 'Fechar o gráfico' : 'Ver o gráfico'}</button>
          {:else if id === 'bombonas'}
            <p class="legenda">No fim, arraste a estante até a bombona certa.</p>
          {/if}
        </div>
      </JanelaDoObjeto>
    {/if}
  </div>
  {#if painel}
    <div class="lupa-fixa">
      {#if painel === 'grafico'}<GraficoBradford {b} />{:else}<LupaBradford cubeta={b.ultima ?? b.padroes.at(-1) ?? null} />{/if}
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
  <p class="legenda">Peças genéricas, sem marca, em escala aproximada. Arraste a micropipeta para girar o volume e o botão do aparelho para mudar λ; no fim, arraste a estante até a bombona; arraste o fundo para girar a câmera.</p>
</div>

<style>
  /* largura fixa e contorno no lugar da borda: medida arredondada quebrava o texto e cortava o botão */
  .palco :global(.acoes) { width: min(22rem, calc(100% - 16px)); border-width: 0; outline: var(--borda-fina) solid var(--borda); }
  .palco .msg.msg { top: auto; bottom: var(--espaco-3); left: var(--espaco-2); right: var(--espaco-2); transform: none; width: fit-content; max-width: 34rem; margin-inline: auto; }
  @media (min-width: 60.01rem) { .palco .msg.ao-lado { left: 20.5rem; margin-inline: 0; } }
  .moldura { position: relative; }
  .lupa-fixa { position: absolute; z-index: 2; left: var(--espaco-2); bottom: var(--espaco-2); width: 19rem; padding: var(--espaco-2); background: var(--superficie); border: var(--borda-fina) solid var(--destaque); border-radius: var(--raio-md); }
  @media (max-width: 60rem) { .lupa-fixa { position: static; width: auto; max-width: 26rem; margin: var(--espaco-2) auto 0; } }
</style>
