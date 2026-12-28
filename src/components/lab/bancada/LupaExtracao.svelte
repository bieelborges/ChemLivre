<script lang="ts">
  // LupaExtracao.svelte — lupa molecular presa ao funil da bancada de extração ácido-base.
  // Seis fichas por composto: neutras na camada orgânica, com carga na água. As que já foram para os béqueres somem do funil.
  // Esquema: a posição de cada ficha vem da fração calculada no modelo; não é escala.
  import type { Composto, Trio } from '../../../lab/modelos/extracao-acido-base';
  interface Props { org: Trio; aq: Trio; inicial: Trio; temAgua: boolean; aquosaEmbaixo: boolean }
  let { org, aq, inicial, temAgua, aquosaEmbaixo }: Props = $props();

  const N = 6;
  const TIPOS: { id: Composto; nome: string; neutro: string; ion: string }[] = [
    { id: 'ab', nome: 'ácido benzoico', neutro: 'CO₂H', ion: 'CO₂⁻' },
    { id: 'na', nome: '4-nitroanilina', neutro: 'NH₂', ion: 'NH₃⁺' },
    { id: 'nf', nome: 'naftaleno', neutro: '', ion: '' },
  ];
  const conta = (x: number, t: number) => (t > 0 ? Math.round((N * x) / t) : 0);
  const fichas = $derived(
    (['org', 'aq'] as const).flatMap((camada) => {
      const lista = TIPOS.flatMap((t) => Array.from({ length: conta((camada === 'org' ? org : aq)[t.id], inicial[t.id]) }, () => t));
      const y0 = (camada === 'org') === aquosaEmbaixo || !temAgua ? 20 : 96;
      return lista.map((t, i) => ({ t, camada, x: 20 + (i % 6) * 42, y: y0 + Math.floor(i / 6) * 22 }));
    }),
  );
  const resumo = $derived(TIPOS.map((t) => `${t.nome}: ${conta(org[t.id], inicial[t.id])} na fase orgânica, ${conta(aq[t.id], inicial[t.id])} na água`).join('; '));
</script>

<div class="lupa">
  <p class="legenda"><strong>Lupa:</strong> {temAgua ? 'quem vira íon passa para a água.' : 'só a fase orgânica: todos neutros.'}</p>
  <svg viewBox="0 0 260 150" role="img" aria-label={`Dentro do funil, de 6 fichas por composto. ${resumo}`}>
    <rect class="org" x="1" y={temAgua && !aquosaEmbaixo ? 78 : 1} width="258" height={temAgua ? 71 : 148} />
    {#if temAgua}<rect class="aq" x="1" y={aquosaEmbaixo ? 78 : 1} width="258" height="71" />{/if}
    <text class="rot" x="254" y={temAgua && !aquosaEmbaixo ? 145 : temAgua ? 68 : 145}>orgânica</text>
    {#if temAgua}<text class="rot" x="254" y={aquosaEmbaixo ? 145 : 68}>água</text>{/if}
    {#each fichas as f}
      <g class={f.t.id} transform={`translate(${f.x} ${f.y})`}>
        {#if f.t.id === 'nf'}
          <polygon points="-7,-4 0,-8 7,-4 7,4 0,8 -7,4" /><polygon points="7,-4 14,-8 21,-4 21,4 14,8 7,4" />
        {:else}
          <polygon points="-14,-4 -7,-8 0,-4 0,4 -7,8 -14,4" />
          <text x="2" y="3">{f.camada === 'aq' ? f.t.ion : f.t.neutro}</text>
        {/if}
      </g>
    {/each}
  </svg>
  <p class="legenda">Verde: ácido. Amarelo: amina. Cinza: naftaleno. Fora de escala.</p>
</div>

<style>
  .lupa { display: grid; gap: var(--espaco-1); }
  .lupa p { margin: 0; }
  svg { width: 100%; height: auto; }
  .org { fill: var(--superficie); stroke: var(--borda); }
  .aq { fill: var(--destaque-suave); stroke: var(--borda); }
  polygon { stroke-width: 1.4; }
  .ab polygon { fill: var(--acidos-suave); stroke: var(--acidos); }
  .na polygon { fill: var(--solidos-suave); stroke: var(--solidos); }
  .nf polygon { fill: var(--fundo); stroke: var(--texto-secundario); }
  text { font-size: 8.5px; font-weight: 600; fill: var(--texto); }
  .rot { text-anchor: end; font-size: 8px; font-weight: 500; fill: var(--texto-secundario); }
</style>
