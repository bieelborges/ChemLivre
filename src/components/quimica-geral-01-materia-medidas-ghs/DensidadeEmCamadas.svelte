<script lang="ts">
  // DensidadeEmCamadas.svelte — cena 2: densidade como razão invariante e posição em relação à água.
  // Valores: Al e Cu (Brady, vol. 1, p. 16); água, etanol e CH₂Cl₂ sem fonte conferida (CRC 84ª ed.). Desenho esquemático.
  import dados from '../../data/quimica-geral-01-materia-medidas-ghs.json';
  import FichaSvg from '../visuais/FichaSvg.svelte';
  import { calcularDensidadeOuVolume, posicaoNaAgua } from '../../lib/quimica-geral-01-materia-medidas-ghs';

  let { descricao }: { descricao: string } = $props();
  const LISTA = dados.densidades_referencia.filter((x) => x.id !== 'agua');
  const ROT = { afunda: 'afunda', flutua: 'flutua', 'mistura-se': 'mistura-se com a água' } as const;
  const V = 10; // cm³, volume do exemplo (nosso)
  let id = $state('aluminio');
  let previu = $state<string | null>(null);
  const escolher = (k: string) => { id = k; previu = null; };
  const OPC = [['afunda', 'Afunda'], ['flutua', 'Flutua'], ['mistura-se', 'Mistura']] as const;
  const x = $derived(LISTA.find((i) => i.id === id)!);
  const pos = $derived(posicaoNaAgua(x.densidade_g_cm3, 'miscivel_com_agua' in x && x.miscivel_com_agua === true));
  const massa = $derived(calcularDensidadeOuVolume({ volume_cm3: V, densidade_g_cm3: x.densidade_g_cm3 }).massa_g);
  const fmt = (n: number) => n.toLocaleString('pt-BR', { maximumFractionDigits: 3 });
  const leitura = $derived(`${x.nome}: d = ${fmt(x.densidade_g_cm3)} g cm⁻³; ${fmt(V)} cm³ têm ${fmt(massa)} g. Em água (0,998 g cm⁻³): ${ROT[pos]}. Com 20 cm³ a massa dobra, mas a densidade continua a mesma.`);
  const ySol = $derived(previu === null ? 26 : pos === 'afunda' ? 150 : 66);
</script>

<section role="group" class="dens" data-area="solidos" aria-label="Densidade e posição na água">
  <svg viewBox="0 0 320 210" width="100%" role="group" aria-label={descricao} class="fig">
    <text x="8" y="16" class="rot">amostras de 10 cm³ (toque para pôr na proveta)</text>
    {#each LISTA as i, k (i.id)}
      <FichaSvg x={8} y={26 + k * 40} w={96} h={32} rotulo={i.nome.split(' ')[0]} sub={`${fmt(i.densidade_g_cm3)} g cm⁻³`} ativa={id === i.id} onescolher={() => escolher(i.id)} />
    {/each}
    <rect x="150" y="40" width="90" height="150" rx="4" class="vidro" />
    <rect x="151" y="80" width="88" height="109" class="agua" />
    <text x="246" y="86" class="rot">água: 0,998</text>
    {#if previu !== null && pos === 'mistura-se'}
      <rect x="151" y="80" width="88" height="109" class="mistura" />
    {:else}
      <rect x="171" y={ySol} width="48" height="20" rx="3" class="amostra" />
      <text x="195" y={ySol + 14} text-anchor="middle" class="rot forte">{x.nome.split(' ')[0]}</text>
    {/if}
    {#if previu === null}
      <text x="250" y="130" class="rot">O que acontece?</text>
      {#each OPC as [k, rot], j}
        <FichaSvg x={250} y={138 + j * 22} w={64} h={18} rotulo={rot} aria={`Prever: ${rot}`} onescolher={() => (previu = k)} />
      {/each}
    {:else}
      <text x="250" y="130" class="rot forte">{previu === pos ? 'Acertou.' : 'Não foi isso.'}</text>
    {/if}
  </svg>
  <p class="leitura" aria-live="polite">{previu === null ? `${x.nome} está sobre a proveta. Preveja no desenho se afunda, flutua ou se mistura.` : leitura}</p>
</section>

<style>
  .dens { display: grid; gap: var(--espaco-3); min-width: 0; }
  .fig { max-width: 34rem; height: auto; overflow: visible; }
  .vidro { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.5; }
  .agua { fill: var(--area-suave); }
  .mistura { fill: var(--area); fill-opacity: 0.25; }
  .amostra { fill: var(--texto-secundario); fill-opacity: 0.6; stroke: var(--texto); stroke-width: 1.5; }
  .rot { font-size: 9px; fill: var(--texto-secundario); }
  .forte { font-weight: 600; fill: var(--texto); }
  .amostra { transition: y 0.25s ease-out; }
  @media (prefers-reduced-motion: reduce) { .amostra { transition: none; } }
  .leitura { margin: 0; min-height: 4.5em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>
