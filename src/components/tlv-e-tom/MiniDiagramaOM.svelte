<script lang="ts">
  // ============================================================
  // MiniDiagramaOM.svelte — diagrama de OM em miniatura, SÓ LEITURA (para cartões e comparações).
  // Os níveis e os elétrons vêm do modelo (estadoFundamental em src/lib/tom-figuras.ts): ordem do livro
  // (Miessler, Fig. 5.7, p. 126) e preenchimento por Aufbau, Hund e Pauli. Qualitativo, sem escala.
  // Antiligante = traço tracejado (e "*" no nome); a cor nunca é a única pista.
  // ============================================================
  import { estadoFundamental } from '../../lib/tom-figuras';
  import { eletronsNoOrbital } from '../../lib/diagrama-energia';

  interface Props {
    especie: string;
    /** largura em px */
    largura?: number;
    /** ids de níveis a realçar (opcional; só acrescenta destaque) */
    realce?: string[] | null;
  }
  let { especie, largura = 190, realce = null }: Props = $props();

  const LINHA = 22; // px por nível
  const est = $derived(estadoFundamental(especie));
  const lista = $derived([...est.niveis].reverse()); // de cima (mais alto) para baixo
  const altura = $derived(lista.length * LINHA + 6);
  const seta = (v: number) => (v === 1 ? '↑' : v === -1 ? '↓' : '');
  const texto = $derived(
    est.niveis
      .map((n) => `${n.rotulo}: ${(est.ocupacao[n.id] ?? []).reduce((t, o) => t + eletronsNoOrbital(o), 0)}`)
      .join(', '),
  );
</script>

<svg class="mini" width={largura} height={altura} viewBox={`0 0 ${largura} ${altura}`} role="img" aria-label={`Diagrama de OM (só leitura), de baixo para cima: ${texto} elétrons.`}>
  {#each lista as n, k}
    {@const yy = 6 + k * LINHA + LINHA / 2}
    {@const orbs = est.ocupacao[n.id] ?? []}
    {#each orbs as orb, j}
      {@const x0 = 8 + j * 46}
      <line x1={x0} x2={x0 + 40} y1={yy + 6} y2={yy + 6} class={(n.tipo === 'antiligante' ? 'nivel anti' : n.tipo === 'nao-ligante' ? 'nivel nao' : 'nivel') + (realce?.includes(n.id) ? ' realce' : '')} />
      <text x={x0 + 20} y={yy - 1} class="eletrons" text-anchor="middle" dominant-baseline="central">{orb.map(seta).join(' ')}</text>
    {/each}
    <text x={8 + 2 * 46 + 6} y={yy + 3} class="nome" dominant-baseline="central">{n.rotulo}</text>
  {/each}
</svg>

<style>
  .mini {
    display: block;
  }
  .nivel {
    stroke: var(--texto);
    stroke-width: 2;
  }
  .nivel.anti {
    stroke-dasharray: 4 3;
  }
  .nivel.nao {
    stroke-dasharray: 1 3;
  }
  .nivel.realce {
    stroke: var(--destaque);
    stroke-width: 4;
  }
  .eletrons {
    fill: var(--texto);
    font-family: var(--fonte-mono);
    font-size: 13px;
  }
  .nome {
    fill: var(--texto-secundario);
    font-family: var(--fonte-mono);
    font-size: 12px;
  }
</style>
