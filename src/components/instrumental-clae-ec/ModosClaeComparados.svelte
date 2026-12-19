<script lang="ts">
  // ============================================================
  // ModosClaeComparados.svelte — cena 3 do M21: quatro modos de CLAE lado a lado (partição C18, troca iônica, exclusão por tamanho e fase quiral).
  //   Cada cartão é um botão: toca para ler como funciona e a ordem de saída. Movimento só em CSS e desligado com prefers-reduced-motion.
  //   Fontes: Inst5, p. 654–655 (partição), p. 664–665 (troca iônica), p. 668–671 (exclusão); Fund8, p. 1004 (quiral). Props: descricao.
  // ============================================================
  import { DADOS } from '../../lib/instrumental-clae-ec';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const CARTOES = DADOS.modos_clae.cartoes;
  let sel = $state('particao');
  const atual = $derived(CARTOES.find((c) => c.id === sel)!);
  const leitura = $derived(`${atual.nome}. Fase estacionária: ${atual.fase}. ${atual.mecanismo} Ordem de saída: 1º ${atual.ordem[0]}; 2º ${atual.ordem[1]}. Fonte: ${atual.fonte}.`);
</script>

<section class="painel" data-area="solidos" aria-label="Modos de CLAE comparados" aria-describedby={`${uid}-d`}>
  <div class="grade" role="group" aria-label="Escolha um modo de cromatografia líquida">
    {#each CARTOES as c (c.id)}
      <button type="button" class="cartao" aria-pressed={sel === c.id} onclick={() => (sel = c.id)} aria-label={`${c.nome}: mostrar como funciona`}>
        <svg viewBox="0 0 150 86" aria-hidden="true">
          <rect x="6" y="18" width="138" height="48" rx="6" class="tubo" />
          {#if c.id === 'particao'}
            {#each [20, 44, 68, 92, 116] as x (x)}<path d={`M${x} 66 l3 -8 l3 8 l3 -8 l3 8 l3 -8 l3 8`} class="cadeia" />{/each}
          {:else if c.id === 'troca'}
            {#each [24, 52, 80, 108] as x (x)}<circle cx={x} cy="60" r="5" class="grao" /><text x={x} y="63" text-anchor="middle" class="sinal">−</text>{/each}
          {:else if c.id === 'exclusao'}
            {#each [26, 62, 98, 128] as x (x)}<circle cx={x} cy="52" r="11" class="grao" /><circle cx={x - 3} cy="50" r="2" class="poro" /><circle cx={x + 4} cy="55" r="2" class="poro" />{/each}
          {:else}
            {#each [24, 52, 80, 108] as x (x)}<path d={`M${x} 66 v-9 l7 0`} class="cadeia" />{/each}
          {/if}
          <!-- solutos: o 1º é o que sai antes (anda mais), o 2º anda menos -->
          <g class="mov m-rapido">
            {#if c.id === 'exclusao'}<circle cx="14" cy="30" r="7" class="soluto" />{:else}<circle cx="14" cy="32" r="5" class="soluto" />{/if}
          </g>
          <g class="mov m-lento">
            {#if c.id === 'exclusao'}<circle cx="14" cy="42" r="3" class="soluto vazado" />{:else}<rect x="9" y="38" width="10" height="10" class="soluto vazado" />{/if}
          </g>
        </svg>
        <span class="nome">{c.nome}</span>
      </button>
    {/each}
  </div>
  <div class="detalhe" aria-live="polite">
    <p class="linha"><strong>Fase estacionária.</strong> {atual.fase}.</p>
    <p class="linha">{atual.mecanismo}</p>
    <ol class="ordem" aria-label="Ordem de saída">
      <li>{atual.ordem[0]}</li>
      <li>{atual.ordem[1]}</li>
    </ol>
    <p class="rodape">{atual.fonte}.</p>
  </div>
  <p class="oculto" id={`${uid}-d`}>{descricao} {leitura}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  .grade { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--espaco-2); }
  .cartao { display: grid; gap: var(--espaco-1); padding: var(--espaco-2); min-height: var(--altura-toque); text-align: left; background: var(--fundo); color: var(--texto); border: 1.4px solid var(--texto-secundario); border-radius: 8px; cursor: pointer; font: inherit; }
  .cartao[aria-pressed='true'] { background: var(--area-suave); border-color: var(--area); outline: 2px solid var(--area); outline-offset: -2px; }
  .cartao svg { width: 100%; height: auto; display: block; }
  .nome { font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); font-weight: 600; }
  .tubo { fill: none; stroke: var(--texto-secundario); stroke-width: 1.4; }
  .cadeia { fill: none; stroke: var(--texto-secundario); stroke-width: 1.4; }
  .grao { fill: var(--area-suave); stroke: var(--texto-secundario); stroke-width: 1.2; }
  .poro { fill: var(--fundo); stroke: var(--texto-secundario); stroke-width: 0.8; }
  .sinal { font-size: 9px; fill: var(--texto); font-weight: 700; }
  .soluto { fill: var(--area); stroke: var(--texto); stroke-width: 1.2; }
  .soluto.vazado { fill: var(--fundo); stroke: var(--texto); stroke-width: 2; }
  .mov { animation: corre 5s ease-in-out infinite alternate; }
  .m-lento { animation-duration: 9s; }
  @keyframes corre { from { transform: translateX(0); } to { transform: translateX(112px); } }
  @media (prefers-reduced-motion: reduce) { .mov { animation: none; } .m-rapido { transform: translateX(96px); } .m-lento { transform: translateX(44px); } }
  .detalhe { display: grid; gap: var(--espaco-2); min-height: 11em; }
  .linha { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .ordem { margin: 0; padding-left: 1.4em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>
