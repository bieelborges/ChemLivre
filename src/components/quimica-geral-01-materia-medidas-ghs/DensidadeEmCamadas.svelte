<script lang="ts">
  // DensidadeEmCamadas.svelte — cena 2: densidade como razão invariante e posição em relação à água.
  // Valores: Al e Cu (Brady, vol. 1, p. 16); água, etanol e CH₂Cl₂ sem fonte conferida (CRC 84ª ed.). Desenho esquemático.
  import dados from '../../data/quimica-geral-01-materia-medidas-ghs.json';
  import FichaSvg from '../visuais/FichaSvg.svelte';
  import VidrariaSvg from '../visuais/VidrariaSvg.svelte';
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
  const leitura = $derived(`${x.nome}: d = ${fmt(x.densidade_g_cm3)} g cm⁻³; ${fmt(V)} cm³ têm ${fmt(massa)} g. Em água (0,998 g cm⁻³): ${ROT[pos]}${pos === 'afunda' ? ', e o nível sobe de 60 para 70 mL' : ''}. Com 20 cm³ a massa dobra, mas a densidade continua a mesma.`);
  // proveta de 100 mL com 60 mL de água: 10 cm³ submersos levam o nível a 70 mL
  const ESC = 0.68, PE = 236;
  const yTela = (yLocal: number) => PE + (yLocal - 353) * ESC;
  const caiu = $derived(previu !== null);
  const nivel = $derived(caiu && pos !== 'mistura-se' ? 70 : 60);
  const liquido = $derived(x.estado === 'líquido');
  const ySol = $derived(!caiu ? 26 : pos === 'afunda' ? yTela(338) - 18 : yTela(214) - 9);
</script>

<section role="group" class="dens" data-area="solidos" aria-label="Densidade e posição na água">
  <svg viewBox="0 0 320 244" width="100%" role="group" aria-label={descricao} class="fig">
    <text x="8" y="16" class="rot">amostras de 10 cm³ (toque para pôr na proveta)</text>
    {#each LISTA as i, k (i.id)}
      <FichaSvg x={8} y={26 + k * 40} w={96} h={32} rotulo={i.nome.split(' ')[0]} sub={`${fmt(i.densidade_g_cm3)} g cm⁻³`} ativa={id === i.id} onescolher={() => escolher(i.id)} />
    {/each}
    <VidrariaSvg tipo="proveta" x={185} y={PE} escala={ESC} volume={nivel} cor="var(--destaque)" opacidade={caiu && pos === 'mistura-se' ? 0.35 : 0.18} numeros>
      {#if caiu && pos === 'afunda' && liquido}<rect x="212" y="318" width="56" height="20" class="camada" />{/if}
    </VidrariaSvg>
    {#if !(caiu && (pos === 'mistura-se' || liquido))}
      <rect x="170" y={ySol} width="30" height="17" rx={liquido ? 8 : 2} class="amostra" />
    {/if}
    {#if !caiu}<text x="206" y="38" class="rot forte">{x.nome.split(' ')[0]}</text>{/if}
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
  .camada { fill: var(--texto-secundario); fill-opacity: 0.6; stroke: var(--texto); stroke-width: 1.5; }
  .amostra { fill: var(--texto-secundario); fill-opacity: 0.6; stroke: var(--texto); stroke-width: 1.5; }
  .rot { font-size: 9px; fill: var(--texto-secundario); }
  .forte { font-weight: 600; fill: var(--texto); }
  .amostra { transition: y 0.25s ease-out; }
  @media (prefers-reduced-motion: reduce) { .amostra { transition: none; } }
  .leitura { margin: 0; min-height: 4.5em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>
