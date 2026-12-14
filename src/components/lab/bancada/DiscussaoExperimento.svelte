<script lang="ts">
  // ============================================================
  // DiscussaoExperimento.svelte — cartões de discussão (metodologia e teoria).
  // Uma pergunta-guia por cartão; o aluno PREVÊ tocando num cenário (2–3) e só então vê a
  // explicação. Sem texto digitado, sem nota de prova. Teclado: Tab/Enter, ou teclas 1–3.
  // Textos aceitam $...$ e \ce{...}.
  // ============================================================
  import 'katex/dist/katex.min.css';
  import { comFormulas } from '../../../lib/formulas';

  interface Cenario {
    texto: string;
    correto: boolean;
    porque: string;
  }
  export interface CartaoDiscussao {
    id: string;
    tipo: 'metodologia' | 'teoria';
    pergunta: string;
    cenarios: Cenario[];
    explicacao: string;
    dado?: string;
  }
  interface Props {
    cartoes: CartaoDiscussao[];
  }
  let { cartoes }: Props = $props();

  let i = $state(0);
  let escolhas = $state<Record<string, number>>({});
  const c = $derived(cartoes[i]);
  const escolhido = $derived(c ? escolhas[c.id] : undefined);
  const revelado = $derived(escolhido !== undefined);
  const feitos = $derived(cartoes.filter((x) => escolhas[x.id] !== undefined).length);
  const acertos = $derived(cartoes.filter((x) => escolhas[x.id] !== undefined && x.cenarios[escolhas[x.id]]?.correto).length);
  const TIPO = { metodologia: { nome: 'Metodologia', icone: '⚙' }, teoria: { nome: 'Teoria', icone: '⚛' } } as const;
  const letra = (k: number) => String.fromCharCode(65 + k);

  function escolher(k: number) {
    if (revelado || !c) return;
    escolhas[c.id] = k;
  }
  function ir(d: number) {
    i = Math.max(0, Math.min(cartoes.length - 1, i + d));
  }
  function tecla(e: KeyboardEvent) {
    const n = Number(e.key);
    if (n >= 1 && n <= (c?.cenarios.length ?? 0) && !e.ctrlKey && !e.metaKey && !e.altKey) escolher(n - 1);
  }
</script>

<section class="discussao" aria-label="Discussão do experimento" onkeydown={tecla}>
  <header class="topo">
    <h3>Discussão do experimento</h3>
    <div class="prog" role="group" aria-label="Progresso">
      <span class="texto-prog">{i + 1} de {cartoes.length}</span>
      <span class="pontos" aria-hidden="true">
        {#each cartoes as x, k}<span class="ponto" class:aqui={k === i} class:feito={escolhas[x.id] !== undefined} class:certo={escolhas[x.id] !== undefined && x.cenarios[escolhas[x.id]]?.correto}></span>{/each}
      </span>
    </div>
  </header>

  {#if c}
    <article class="cartao {c.tipo}">
      <span class="etiqueta"><span aria-hidden="true">{TIPO[c.tipo].icone}</span> {TIPO[c.tipo].nome}</span>
      <h4 class="pergunta">{@html comFormulas(c.pergunta)}</h4>
      <p class="dica">Preveja antes de ver a resposta. Escolha um cenário (ou tecle 1 a {c.cenarios.length}).</p>
      <div class="cenarios" role="group" aria-label="Cenários possíveis">
        {#each c.cenarios as cen, k}
          {@const mostra = revelado && (k === escolhido || cen.correto)}
          <button
            type="button"
            class="cenario"
            class:certo={revelado && cen.correto}
            class:errado={revelado && k === escolhido && !cen.correto}
            class:apagado={revelado && k !== escolhido && !cen.correto}
            aria-pressed={revelado ? k === escolhido : undefined}
            disabled={revelado}
            onclick={() => escolher(k)}
          >
            <span class="letra" aria-hidden="true">{revelado && cen.correto ? '✓' : revelado && k === escolhido ? '✕' : letra(k)}</span>
            <span class="corpo">
              <span class="ct">{@html comFormulas(cen.texto)}</span>
              {#if mostra}<span class="porque">{@html comFormulas(cen.porque)}</span>{/if}
            </span>
          </button>
        {/each}
      </div>
      <div class="resultado" aria-live="polite">
        {#if revelado}
          <p class="veredito" class:ok={c.cenarios[escolhido!].correto}>{c.cenarios[escolhido!].correto ? 'Previsão certa.' : 'Não foi dessa vez, e tudo bem: veja por quê.'}</p>
          <p class="explica">{@html comFormulas(c.explicacao)}</p>
          {#if c.dado}<p class="dado"><span aria-hidden="true">◆</span> {@html comFormulas(c.dado)}</p>{/if}
        {/if}
      </div>
    </article>
    <footer class="nav">
      <button type="button" class="botao botao-secundario" onclick={() => ir(-1)} disabled={i === 0}>◀ Anterior</button>
      <span class="placar" aria-live="polite">{feitos === cartoes.length ? `Previsões certas: ${acertos} de ${cartoes.length}` : `${feitos} respondidos`}</span>
      <button type="button" class="botao" onclick={() => ir(1)} disabled={i === cartoes.length - 1}>Próximo ▶</button>
    </footer>
  {/if}
</section>

<style>
  .discussao { display: grid; gap: var(--espaco-3); }
  .topo { display: flex; align-items: center; justify-content: space-between; gap: var(--espaco-3); flex-wrap: wrap; }
  h3 { margin: 0; font-size: var(--tamanho-h3); line-height: var(--linha-h3); }
  .prog { display: flex; align-items: center; gap: var(--espaco-2); }
  .texto-prog { font-family: var(--fonte-mono); font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  .pontos { display: inline-flex; gap: 6px; }
  .ponto { width: 10px; height: 10px; border-radius: var(--raio-pilula); background: var(--borda); }
  .ponto.feito { background: var(--erro); }
  .ponto.certo { background: var(--acidos); }
  .ponto.aqui { outline: 2px solid var(--destaque); outline-offset: 2px; }
  .cartao { display: grid; gap: var(--espaco-3); padding: var(--espaco-4); background: var(--superficie); border: var(--borda-fina) solid var(--borda); border-left: 6px solid var(--destaque); border-radius: var(--raio-md); }
  .cartao.teoria { border-left-color: var(--redox); }
  .etiqueta { justify-self: start; display: inline-flex; gap: var(--espaco-1); padding: 2px var(--espaco-3); border-radius: var(--raio-pilula); font-size: var(--tamanho-legenda); font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase; background: var(--destaque-suave); color: var(--destaque-texto); }
  .teoria .etiqueta { background: var(--redox-suave); color: var(--redox); }
  .pergunta { margin: 0; font-family: var(--fonte-titulo); font-weight: 600; font-size: var(--tamanho-h2); line-height: var(--linha-h2); letter-spacing: var(--espacamento-h2); color: var(--texto); }
  .dica { margin: 0; font-size: var(--tamanho-legenda); color: var(--texto-secundario); }
  .cenarios { display: grid; gap: var(--espaco-2); }
  .cenario { display: grid; grid-template-columns: auto 1fr; gap: var(--espaco-3); align-items: start; text-align: left; padding: var(--espaco-3); min-height: 3.5rem; font: inherit; font-size: var(--tamanho-corpo); line-height: 1.5rem; color: var(--texto); background: var(--fundo); border: 2px solid var(--borda); border-radius: var(--raio-sm); cursor: pointer; }
  .cenario:not(:disabled):hover { border-color: var(--destaque); background: var(--destaque-suave); }
  .cenario:focus-visible { outline: var(--contorno-foco) solid var(--destaque); outline-offset: 2px; }
  .cenario:disabled { cursor: default; color: var(--texto); }
  .letra { width: 2rem; height: 2rem; display: grid; place-items: center; border-radius: var(--raio-pilula); background: var(--borda); font-weight: 700; font-size: var(--tamanho-rotulo); }
  .corpo { display: grid; gap: var(--espaco-1); }
  .porque { font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-corpo); }
  .cenario.certo { background: var(--acidos-suave); border-color: var(--acidos); }
  .cenario.certo .letra { background: var(--acidos); color: var(--superficie); }
  .cenario.errado { background: var(--erro-suave); border-color: var(--erro); }
  .cenario.errado .letra { background: var(--erro); color: var(--superficie); }
  .cenario.apagado { opacity: 0.55; }
  .resultado { display: grid; gap: var(--espaco-2); }
  .resultado p { margin: 0; }
  .veredito { font-weight: 700; color: var(--erro); }
  .veredito.ok { color: var(--acidos); }
  .explica { font-size: var(--tamanho-corpo); line-height: var(--linha-corpo); color: var(--texto-corpo); }
  .dado { padding: var(--espaco-2) var(--espaco-3); border-radius: var(--raio-sm); background: var(--solidos-suave); color: var(--texto); font-size: var(--tamanho-rotulo); }
  .dado span { color: var(--solidos); }
  .nav { display: flex; align-items: center; justify-content: space-between; gap: var(--espaco-2); flex-wrap: wrap; }
  .placar { font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  @media (max-width: 640px) { .cartao { padding: var(--espaco-3); } .pergunta { font-size: var(--tamanho-h3); line-height: var(--linha-h3); } }
</style>
