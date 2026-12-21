<script lang="ts">
  // ============================================================
  // FluxoDeComparacao.svelte — cena 5: que teste usar para comparar métodos? (teste F → escolha do teste t → conclusão)
  //
  // Fluxograma real: losangos = decisões (sim/não), retângulos = cálculos, pílulas = conclusões. O aluno responde às
  // perguntas e o CAMINHO percorrido fica em traço grosso (o resto, tracejado fino). Dois exemplos do livro rodam o caminho
  // sozinhos e mostram os números do modelo: Exemplo 7.8 (teste F, p. 162–163) e Exemplo 7.6 (t de duas médias, p. 158).
  // Fonte do roteiro: Skoog, Seção 7B (p. 155–159) e 7C (p. 162). Não-rejeitar H0 não prova que as médias são iguais (p. 158–159).
  // Química: testeF e testeTDuasMediasResumo (src/lib/analitica-estatistica.ts). Props: descricao (obrigatório)
  // ============================================================
  import FichaSvg from '../visuais/FichaSvg.svelte';
  import { CASOS, fmt, testeF, testeTDuasMediasResumo } from '../../lib/analitica-estatistica';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  let temRef = $state<boolean | null>(null); // D1
  let variaIgual = $state<boolean | null>(null); // D2 (true = variâncias estatisticamente iguais)
  let tRejeita = $state<boolean | null>(null); // D3
  let exemplo = $state<'F' | 't' | null>(null);

  const co = CASOS.dois_metodos_CO;
  const exF = testeF(co.modificacao_1.s, 12, co.modificacao_2.s, 12); // entre as duas modificações (p. 163)
  const vi = CASOS.dois_toneis;
  const exT = testeTDuasMediasResumo(vi.tonel_1, vi.tonel_2, vi.s_agrupado, 95);

  const pergunta = $derived(
    temRef === null
      ? { id: 'D1', texto: 'Há um valor de referência certificado para comparar?' }
      : temRef === false && variaIgual === null
        ? { id: 'D2', texto: 'O teste F indica variâncias iguais (F menor que o crítico)?' }
        : tRejeita === null
          ? { id: 'D3', texto: 'O |t| calculado é maior que o t crítico?' }
          : null,
  );
  function responder(sim: boolean) {
    exemplo = null;
    if (!pergunta) return;
    if (pergunta.id === 'D1') temRef = sim;
    else if (pergunta.id === 'D2') variaIgual = sim;
    else tRejeita = sim;
  }
  function recomecar() {
    temRef = variaIgual = tRejeita = exemplo = null;
  }
  function rodarExemplo(qual: 'F' | 't') {
    recomecar();
    exemplo = qual;
    temRef = false;
    variaIgual = !exF.rejeitar; // 7.8: F = 1,56 < 2,69 → iguais
    if (qual === 't') tRejeita = exT.rejeitar;
  }

  // ---------- caminho ----------
  const noAtivo = $derived({
    D1: true,
    P1: temRef === true,
    D2: temRef === false,
    P2: variaIgual === true,
    P3: variaIgual === false,
    D3: temRef === true || variaIgual !== null,
    R1: tRejeita === true,
    R2: tRejeita === false,
  });
  const arestaAtiva = $derived({
    e1: temRef === true,
    e2: temRef === false,
    e3: variaIgual === true,
    e4: variaIgual === false,
    e6: variaIgual === true,
    e7: variaIgual === false,
    e8: tRejeita === true,
    e9: tRejeita === false,
  });
  const atual = $derived(pergunta?.id ?? null);

  const resumoCaminho = $derived(
    [
      temRef === null ? '' : temRef ? 'com valor de referência: t da média contra o valor certificado' : 'sem referência: dois conjuntos',
      variaIgual === null ? '' : variaIgual ? 'variâncias iguais: t com s agrupado' : 'variâncias diferentes: t sem agrupar',
      tRejeita === null ? '' : tRejeita ? 'conclusão: diferença real (viés)' : 'conclusão: sem diferença detectável',
    ]
      .filter(Boolean)
      .join('; ') || 'nenhuma escolha feita ainda',
  );
  const descricaoDesenho = $derived(`${descricao} Caminho até agora: ${resumoCaminho}.`);

  const nota = $derived.by(() => {
    if (tRejeita === false && exemplo === 't')
      return `Exemplo 7.6 (p. 158): t = ${fmt(exT.t, 3)} com ν = ${exT.gl}; t crítico a 95% = ${fmt(exT.tCrit, 2)}. Não rejeita: nada indica que os toneis diferem. Isso não prova que são iguais.`;
    if (exemplo === 'F')
      return `Exemplo 7.8 (p. 163): F = (${fmt(co.modificacao_1.s, 2)})² ÷ (${fmt(co.modificacao_2.s, 2)})² = ${fmt(exF.F, 2)}, menor que ${fmt(exF.fCrit, 2)} (ν = 12 e 12): as duas precisões são equivalentes. Siga com o t agrupado.`;
    if (tRejeita === false) return 'Não rejeitar não prova que são iguais: significa só que o teste não achou diferença com esses dados (p. 158–159).';
    if (tRejeita === true) return 'A diferença é maior do que o erro aleatório explicaria, no nível de confiança escolhido.';
    return '';
  });

  const classe = (ativo: boolean, atualNo: boolean) => ({ ativo, atual: atualNo });
</script>

<section class="fluxo" data-area="quimiometria" aria-label="Fluxograma de comparação de métodos">
  <svg viewBox="0 0 360 470" class="desenho" role="group" aria-label={descricaoDesenho}>
    <defs>
      <marker id="seta" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ponta" /></marker>
      <marker id="seta-forte" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ponta forte" /></marker>
    </defs>

    <!-- arestas -->
    <polyline points="180,76 180,92 80,92 80,100" class:aresta={true} class:ativa={arestaAtiva.e1} marker-end={arestaAtiva.e1 ? 'url(#seta-forte)' : 'url(#seta)'} />
    <polyline points="180,76 180,92 270,92 270,100" class:aresta={true} class:ativa={arestaAtiva.e2} marker-end={arestaAtiva.e2 ? 'url(#seta-forte)' : 'url(#seta)'} />
    <polyline points="270,168 270,186 205,186 205,200" class:aresta={true} class:ativa={arestaAtiva.e3} marker-end={arestaAtiva.e3 ? 'url(#seta-forte)' : 'url(#seta)'} />
    <polyline points="270,168 270,186 325,186 325,200" class:aresta={true} class:ativa={arestaAtiva.e4} marker-end={arestaAtiva.e4 ? 'url(#seta-forte)' : 'url(#seta)'} />
    <polyline points="80,160 80,280 150,280 150,300" class:aresta={true} class:ativa={temRef === true} marker-end={temRef === true ? 'url(#seta-forte)' : 'url(#seta)'} />
    <polyline points="205,252 205,280 180,280 180,300" class:aresta={true} class:ativa={arestaAtiva.e6} marker-end={arestaAtiva.e6 ? 'url(#seta-forte)' : 'url(#seta)'} />
    <polyline points="325,252 325,280 210,280 210,300" class:aresta={true} class:ativa={arestaAtiva.e7} marker-end={arestaAtiva.e7 ? 'url(#seta-forte)' : 'url(#seta)'} />
    <polyline points="150,366 150,392 80,392 80,404" class:aresta={true} class:ativa={arestaAtiva.e8} marker-end={arestaAtiva.e8 ? 'url(#seta-forte)' : 'url(#seta)'} />
    <polyline points="210,366 210,392 280,392 280,404" class:aresta={true} class:ativa={arestaAtiva.e9} marker-end={arestaAtiva.e9 ? 'url(#seta-forte)' : 'url(#seta)'} />

    <!-- rótulos sim/não nas arestas -->
    <!-- rótulos sim/não: viram fichas tocáveis na decisão atual -->
    {#if atual === 'D1'}
      <FichaSvg x={96} y={71} w={48} h={24} rotulo="sim" aria="sim: {pergunta?.texto}" onescolher={() => responder(true)} />
    {:else}
      <text x="120" y="88" class="sn" text-anchor="middle">sim</text>
    {/if}
    {#if atual === 'D1'}
      <FichaSvg x={214} y={71} w={48} h={24} rotulo="não" aria="não: {pergunta?.texto}" onescolher={() => responder(false)} />
    {:else}
      <text x="238" y="88" class="sn" text-anchor="middle">não</text>
    {/if}
    {#if atual === 'D2'}
      <FichaSvg x={202} y={165} w={48} h={24} rotulo="sim" aria="sim: {pergunta?.texto}" onescolher={() => responder(true)} />
    {:else}
      <text x="226" y="182" class="sn" text-anchor="middle">sim</text>
    {/if}
    {#if atual === 'D2'}
      <FichaSvg x={282} y={165} w={48} h={24} rotulo="não" aria="não: {pergunta?.texto}" onescolher={() => responder(false)} />
    {:else}
      <text x="306" y="182" class="sn" text-anchor="middle">não</text>
    {/if}
    {#if atual === 'D3'}
      <FichaSvg x={94} y={371} w={48} h={24} rotulo="sim" aria="sim: {pergunta?.texto}" onescolher={() => responder(true)} />
    {:else}
      <text x="118" y="388" class="sn" text-anchor="middle">sim</text>
    {/if}
    {#if atual === 'D3'}
      <FichaSvg x={226} y={371} w={48} h={24} rotulo="não" aria="não: {pergunta?.texto}" onescolher={() => responder(false)} />
    {:else}
      <text x="250" y="388" class="sn" text-anchor="middle">não</text>
    {/if}

    <!-- D1 -->
    <g class={classe(noAtivo.D1, atual === 'D1')}>
      <polygon points="180,10 280,44 180,78 80,44" class="no decisao" />
      <text x="180" y="41" class="txt" text-anchor="middle">Há valor certificado</text>
      <text x="180" y="54" class="txt" text-anchor="middle">de referência?</text>
    </g>
    <!-- P1 -->
    <g class={classe(noAtivo.P1, false)}>
      <rect x="20" y="100" width="120" height="60" rx="6" class="no calculo" />
      <text x="80" y="124" class="txt" text-anchor="middle">t da média contra</text>
      <text x="80" y="137" class="txt" text-anchor="middle">o valor certificado</text>
      <text x="80" y="150" class="txt peq" text-anchor="middle">ν = N − 1</text>
    </g>
    <!-- D2 -->
    <g class={classe(noAtivo.D2, atual === 'D2')}>
      <polygon points="270,100 340,134 270,168 200,134" class="no decisao" />
      <text x="270" y="131" class="txt" text-anchor="middle">Variâncias</text>
      <text x="270" y="144" class="txt" text-anchor="middle">iguais? (F)</text>
    </g>
    <!-- P2, P3 -->
    <g class={classe(noAtivo.P2, false)}>
      <rect x="152" y="200" width="106" height="52" rx="6" class="no calculo" />
      <text x="205" y="222" class="txt" text-anchor="middle">t com s agrupado</text>
      <text x="205" y="236" class="txt peq" text-anchor="middle">ν = N₁ + N₂ − 2</text>
    </g>
    <g class={classe(noAtivo.P3, false)}>
      <rect x="268" y="200" width="88" height="52" rx="6" class="no calculo" />
      <text x="312" y="222" class="txt" text-anchor="middle">t sem</text>
      <text x="312" y="236" class="txt" text-anchor="middle">agrupar</text>
    </g>
    <!-- D3 -->
    <g class={classe(noAtivo.D3, atual === 'D3')}>
      <polygon points="180,300 262,333 180,366 98,333" class="no decisao" />
      <text x="180" y="330" class="txt" text-anchor="middle">|t| maior que o</text>
      <text x="180" y="343" class="txt" text-anchor="middle">t crítico?</text>
    </g>
    <!-- R1, R2 -->
    <g class={classe(noAtivo.R1, false)}>
      <rect x="14" y="404" width="132" height="48" rx="24" class="no resultado" />
      <text x="80" y="425" class="txt" text-anchor="middle">Diferença real</text>
      <text x="80" y="438" class="txt peq" text-anchor="middle">(viés detectado)</text>
    </g>
    <g class={classe(noAtivo.R2, false)}>
      <rect x="214" y="404" width="132" height="48" rx="24" class="no resultado" />
      <text x="280" y="425" class="txt" text-anchor="middle">Sem diferença</text>
      <text x="280" y="438" class="txt peq" text-anchor="middle">detectável</text>
    </g>
  </svg>

  <div class="painel">
    {#if pergunta}
      <p class="pergunta" aria-live="polite"><strong>{pergunta.texto}</strong></p>
      <p class="nota">Toque em <strong>sim</strong> ou <strong>não</strong> na seta do fluxograma.</p>
    {:else}
      <p class="pergunta" aria-live="polite"><strong>Caminho completo.</strong> {tRejeita ? 'Diferença real.' : 'Sem diferença detectável.'}</p>
    {/if}
    <p class="nota" aria-live="polite">{nota}</p>
    <svg class="fichas" viewBox="0 0 380 40" role="group" aria-label="Exemplos do livro">
      <FichaSvg x={2} y={4} w={128} h={30} rotulo="Ex. 7.8: teste F" aria="Exemplo 7.8: teste F" ativa={exemplo === 'F'} onescolher={() => rodarExemplo('F')} />
      <FichaSvg x={136} y={4} w={128} h={30} rotulo="Ex. 7.6: dois toneis" aria="Exemplo 7.6: dois toneis" ativa={exemplo === 't'} onescolher={() => rodarExemplo('t')} />
      <FichaSvg x={270} y={4} w={108} h={30} rotulo="Recomeçar" onescolher={recomecar} />
    </svg>
  </div>
</section>

<style>
  .fluxo {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
    grid-template-columns: minmax(0, 560px);
  }
  .desenho {
    width: 100%;
    height: auto;
    display: block;
  }
  .aresta {
    fill: none;
    stroke: var(--texto-secundario);
    stroke-width: 1;
    stroke-dasharray: 4 3;
  }
  .aresta.ativa {
    stroke: var(--area);
    stroke-width: 3;
    stroke-dasharray: none;
  }
  .ponta {
    fill: var(--texto-secundario);
  }
  .ponta.forte {
    fill: var(--area);
  }
  .no {
    fill: var(--superficie);
    stroke: var(--texto-secundario);
    stroke-width: 1;
  }
  .ativo .no {
    stroke: var(--area);
    stroke-width: 2.5;
    fill: var(--area-suave);
  }
  .atual .no {
    stroke: var(--texto);
    stroke-width: 3;
  }
  .txt {
    font-size: 11px;
    fill: var(--texto);
  }
  .txt.peq {
    font-size: 10px;
    fill: var(--texto-secundario);
  }
  .sn {
    font-size: 11px;
    font-weight: 600;
    fill: var(--texto);
  }
  .painel {
    display: grid;
    gap: var(--espaco-2);
    max-width: 34rem;
  }
  .pergunta,
  .nota {
    margin: 0;
    font-size: var(--tamanho-rotulo);
    line-height: var(--linha-rotulo);
    color: var(--texto);
  }
  .nota {
    min-height: 5em;
    color: var(--texto-corpo);
  }
  .botoes {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
  }
  .botao:focus-visible {
    outline: var(--contorno-foco, 2px) solid var(--destaque);
    outline-offset: 2px;
  }
  svg.fichas {
    width: 100%;
    max-width: 380px;
    height: auto;
  }
</style>
