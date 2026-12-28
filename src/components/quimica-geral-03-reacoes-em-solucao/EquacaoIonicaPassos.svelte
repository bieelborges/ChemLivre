<script lang="ts">
  // Cenas 4 e 5: molecular → iônica completa → iônica líquida, para reações filtradas por tipo.
  import dados from '../../data/quimica-geral-03-reacoes-em-solucao.json';
  import FichaSvg from '../visuais/FichaSvg.svelte';
  import { ion } from '../../lib/quimica-geral-03-reacoes-em-solucao';

  let { descricao, tipos }: { descricao: string; tipos: string[] } = $props();
  const lista = $derived(dados.reacoes.filter((r) => tipos.includes(r.tipo)));
  let escolhida = $state<string | null>(null);
  let passo = $state(1);
  const reacao = $derived(lista.find((r) => r.id === escolhida) ?? lista[0]);
  const CURTO: Record<string, string> = { agcl: 'AgNO₃ + NaCl', pbi2: 'Pb(NO₃)₂ + KI', baso4: 'BaCl₂ + Na₂SO₄', 'hcl-naoh': 'HCl + NaOH', 'h2so4-naoh': 'H₂SO₄ + NaOH', 'na2co3-hcl': 'Na₂CO₃ + HCl' };
  const ativar = (ev: KeyboardEvent, f: () => void) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); f(); } };
  const passos = ['Molecular', 'Iônica completa', 'Iônica líquida'];
  const liquida = $derived(
    reacao.liquida.reagentes.map((r) => (r.coef > 1 ? r.coef + ' ' : '') + (ion(r.id).texto) + '(aq)').join(' + ') + ' → ' +
    reacao.liquida.produtos.map((p) => (p.coef > 1 ? p.coef + ' ' : '') + (dados.especies_neutras.find((e) => e.id === p.id)?.texto ?? p.id) + '(' + p.estado + ')').join(' + '),
  );
  const texto = $derived(passo === 1 ? reacao.molecular : passo === 2 ? reacao.ionica_completa : liquida);
</script>

<section role="group" class="eq" data-area="solidos" aria-label="Equação molecular, iônica completa e iônica líquida">
  <svg viewBox="0 0 340 150" width="100%" role="group" aria-label={descricao} class="fig">
    {#each lista as r, k (r.id)}
      <FichaSvg x={6 + k * 112} y={4} w={106} h={28} rotulo={CURTO[r.id] ?? r.nome} fonte={9.5} aria={r.nome} ativa={reacao.id === r.id} onescolher={() => (escolhida = r.id)} />
    {/each}
    {#each passos as p, i (p)}
      {@const x = 20 + i * 104}
      {@const y = 110 - i * 30}
      <rect {x} {y} width="96" height={146 - y} class="degrau" class:ativo={passo === i + 1} />
      <text x={x + 48} y={y + 16} text-anchor="middle" class="rot forte">{i + 1}. {p}</text>
      <rect {x} y={Math.min(y, 104)} width="96" height={146 - Math.min(y, 104)} class="toque" role="button" tabindex="0" aria-label={`Passo ${i + 1}: equação ${p.toLocaleLowerCase('pt-BR')}`} aria-pressed={passo === i + 1} onclick={() => (passo = i + 1)} onkeydown={(ev) => ativar(ev, () => (passo = i + 1))} />
    {/each}
    <text x="20" y="60" class="rot">suba a escada: cada degrau</text>
    <text x="20" y="72" class="rot">tira o que não muda</text>
  </svg>
  <p class="equacao" role="status" aria-live="polite">{texto}</p>
  <p class="nota">
    {#if passo === 1}Os compostos iônicos solúveis aparecem inteiros, como se fossem moléculas.
    {:else if passo === 2}Eletrólitos fortes dissolvidos viram íons; sólido, gás e água ficam como fórmula.
    {:else}Cortando o que aparece igual nos dois lados, sobram só os íons que mudam. Espectadores cortados: {reacao.espectadores.map((e) => ion(e).texto).join(', ')}.{/if}
    {#if reacao.nota}<br />{reacao.nota}{/if}
  </p>
</section>

<style>
  .eq { display: grid; gap: var(--espaco-3); min-width: 0; }
  .fig { max-width: 36rem; height: auto; user-select: none; }
  .degrau { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.5; }
  .degrau.ativo { fill: var(--area-suave); stroke: var(--area); stroke-width: 3; }
  .rot { font-size: 9.5px; fill: var(--texto-secundario); pointer-events: none; }
  .forte { font-weight: 600; fill: var(--texto); }
  .toque { fill: transparent; cursor: pointer; }
  .toque:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: -2px; }
  .equacao { margin: 0; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-weight: 600; overflow-wrap: anywhere; }
  .nota { margin: 0; font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
</style>
