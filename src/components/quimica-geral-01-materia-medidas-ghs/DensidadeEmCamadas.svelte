<script lang="ts">
  // DensidadeEmCamadas.svelte — cena 2: densidade como razão invariante e posição em relação à água.
  // Valores: Al e Cu (Brady, vol. 1, p. 16); água, etanol e CH₂Cl₂ [PENDENTE_FONTE] (CRC 84ª ed.). Desenho esquemático.
  import dados from '../../data/quimica-geral-01-materia-medidas-ghs.json';
  import { calcularDensidadeOuVolume, posicaoNaAgua } from '../../lib/quimica-geral-01-materia-medidas-ghs';

  let { descricao }: { descricao: string } = $props();
  const LISTA = dados.densidades_referencia.filter((x) => x.id !== 'agua');
  const ROT = { afunda: 'afunda', flutua: 'flutua', 'mistura-se': 'mistura-se com a água' } as const;
  const V = 10; // cm³, volume do exemplo (nosso)
  let id = $state('aluminio');
  const x = $derived(LISTA.find((i) => i.id === id)!);
  const pos = $derived(posicaoNaAgua(x.densidade_g_cm3, 'miscivel_com_agua' in x && x.miscivel_com_agua === true));
  const massa = $derived(calcularDensidadeOuVolume({ volume_cm3: V, densidade_g_cm3: x.densidade_g_cm3 }).massa_g);
  const fmt = (n: number) => n.toLocaleString('pt-BR', { maximumFractionDigits: 3 });
  const leitura = $derived(`${x.nome}: d = ${fmt(x.densidade_g_cm3)} g cm⁻³; ${fmt(V)} cm³ têm ${fmt(massa)} g. Em água (0,998 g cm⁻³): ${ROT[pos]}. Com 20 cm³ a massa dobra, mas a densidade continua a mesma.`);
</script>

<section class="dens" data-area="solidos" aria-label="Densidade e posição na água">
  <div class="botoes" role="group" aria-label="Material">
    {#each LISTA as i (i.id)}
      <button type="button" class="botao botao-secundario" aria-pressed={id === i.id} onclick={() => (id = i.id)}>{i.nome}</button>
    {/each}
  </div>
  <svg viewBox="0 0 220 150" width="100%" role="img" aria-label={`Proveta com água. ${leitura}`} class="fig">
    <rect x="70" y="10" width="80" height="130" rx="4" class="vidro" />
    <rect x="71" y="50" width="78" height="89" class="agua" />
    {#if pos === 'afunda'}
      <rect x="86" y="118" width="48" height="20" rx="3" class="amostra" />
    {:else if pos === 'flutua'}
      <rect x="86" y="38" width="48" height="20" rx="3" class="amostra" />
    {:else}
      <rect x="71" y="50" width="78" height="89" class="mistura" />
    {/if}
    <text x="160" y="30" class="rot">{x.nome.split(' ')[0]}: {fmt(x.densidade_g_cm3)} g cm⁻³</text>
    <text x="160" y="100" class="rot">água: 0,998</text>
  </svg>
  <p class="leitura" aria-live="polite">{leitura}</p>
</section>

<style>
  .dens { display: grid; gap: var(--espaco-3); min-width: 0; }
  .botoes { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .botao[aria-pressed='true'] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .fig { max-width: 26rem; height: auto; overflow: visible; }
  .vidro { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.5; }
  .agua { fill: var(--area-suave); }
  .mistura { fill: var(--area); fill-opacity: 0.25; }
  .amostra { fill: var(--texto-secundario); fill-opacity: 0.6; stroke: var(--texto); stroke-width: 1.5; }
  .rot { font-size: 9px; fill: var(--texto-secundario); }
  .leitura { margin: 0; min-height: 4.5em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>
