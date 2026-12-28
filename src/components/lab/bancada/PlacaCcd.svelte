<script lang="ts">
  // PlacaCcd.svelte — a placa de sílica da bancada de extração: 4 raias, sob luz comum ou UV de 254 nm.
  import type { Mancha } from '../../../lab/cena/funilSeparacao';
  interface Props { estado: string; manchas: Mancha[]; rf: Record<string, number> }
  let { estado, manchas, rf }: Props = $props();
  const RAIAS = ['mistura', 'ácido', 'amina', 'naftaleno'];
  const [y0, yf] = [150, 24];
  const uv = $derived(estado === 'revelada');
  const visiveis = $derived(manchas.filter((m) => uv || m.composto === 'na'));
  const descricao = $derived(
    estado === 'vazia' ? 'Placa ainda vazia.' : `Placa de CCD ${uv ? 'sob UV' : 'à luz comum'}. ${RAIAS.map((r, i) => `${r}: ${visiveis.filter((m) => m.raia === i).length} mancha(s)`).join('; ')}.`,
  );
</script>

<div class="ccd">
  <svg class:sob-uv={uv} viewBox="0 0 220 184" role="img" aria-label={descricao}>
    <rect class="placa" class:uv x="6" y="6" width="208" height="158" rx="2" />
    {#if estado !== 'vazia'}
      <line x1="14" y1={y0} x2="206" y2={y0} />
      {#if estado !== 'aplicada'}<line x1="14" y1={yf} x2="206" y2={yf} class="frente" /><text x="206" y={yf - 4} class="fim">frente do eluente</text>{/if}
      {#each visiveis as m}
        <ellipse class:uv cx={36 + m.raia * 50} cy={estado === 'aplicada' ? y0 : y0 - rf[m.composto] * (y0 - yf)} rx="10" ry="7" opacity={0.45 + 0.55 * Math.min(1, m.fracao * 3)} />
      {/each}
    {/if}
    {#each RAIAS as r, i}<text class="raia" x={36 + i * 50} y="178">{r}</text>{/each}
  </svg>
  <p class="legenda">{estado === 'vazia' ? 'A placa aparece aqui depois da separação.' : uv ? 'UV de 254 nm: a sílica brilha e cada composto faz sombra. Rf ilustrativos; vale a ordem.' : 'Luz comum: só a 4-nitroanilina é visível.'}</p>
</div>

<style>
  .ccd { display: grid; gap: var(--espaco-1); }
  .ccd p { margin: 0; }
  svg { width: 100%; max-width: 20rem; height: auto; }
  .placa { fill: var(--fundo); stroke: var(--texto-secundario); }
  .placa.uv { fill: var(--acidos-suave); }
  line { stroke: var(--texto-secundario); stroke-width: 1; }
  .frente { stroke-dasharray: 4 3; }
  ellipse { fill: var(--solidos); }
  ellipse.uv { fill: var(--texto); }
  text { font-size: 9px; fill: var(--texto); }
  .raia { text-anchor: middle; }
  .fim { text-anchor: end; fill: var(--texto-secundario); }
  /* tema escuro: sob UV a placa continua clara e as manchas, escuras */
  :global([data-tema='escuro']) .placa.uv { fill: var(--acidos); }
  :global([data-tema='escuro']) ellipse.uv, :global([data-tema='escuro']) .sob-uv .fim { fill: var(--fundo); }
  :global([data-tema='escuro']) .sob-uv line { stroke: var(--fundo); }
</style>
