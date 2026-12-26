<script lang="ts">
  // ============================================================
  // LupaCobre.svelte — "lupa molecular" do cristal de citrato de cobre(II),
  // DIRIGIDA PELO MODELO: o desenho segue a hipótese do aluno (n Cu por
  // citrato e x águas). n = 2: dímero em roda de pás (4 pontes carboxilato
  // μ-κO:κO′ e Cu···Cu); n = 1: Cu isolado com dois carboxilatos κO.
  // As águas axiais ligadas ao Cu aparecem primeiro (até 2); as demais
  // ficam soltas na rede do cristal. Esquemático: sem distâncias nem ângulos.
  // O dímero em roda de pás é o do acetato de cobre(II) (van Niekerk e
  // Schoening, Acta Cryst. 1953, 6, 227); a estrutura
  // real do citrato desta síntese não está no artigo (Yoder, 1995).
  // ============================================================
  interface Props {
    nCu: number;
    x: number;
    /** % de Cu medido pela gravimetria (ou null) */
    pctCu: number | null;
    /** % de água medido pela estufa (ou null) */
    pctAgua: number | null;
    confere: boolean;
  }
  let { nCu, x, pctCu, pctAgua, confere }: Props = $props();

  const fmt = (v: number, c = 1) => v.toFixed(c).replace('.', ',');
  const axiais = $derived(Math.min(2, Math.max(0, Math.round(x))));
  const soltas = $derived(Math.min(6, Math.max(0, Math.round(x) - 2)));
  // posições das águas soltas na "rede" (fixas, repartidas pelas laterais)
  const REDE = [[40, 40], [260, 48], [36, 150], [262, 142], [60, 100], [244, 96]];
  // as 4 pontes: [x do arco, lado do arco (−1 esquerda/+1 direita), fundo?]
  const PONTES = [
    { dx: -62, fundo: false }, { dx: 62, fundo: false },
    { dx: -34, fundo: true }, { dx: 34, fundo: true },
  ];
</script>

<figure class="lupa">
  <svg viewBox="0 0 300 200" role="img" aria-label={nCu === 2
    ? `Lupa molecular: dímero em roda de pás, dois Cu ligados por quatro carboxilatos em ponte, com ${axiais} água(s) axial(is) e ${soltas} água(s) na rede do cristal.`
    : `Lupa molecular: um Cu ligado a dois carboxilatos por um oxigênio cada, com ${Math.min(4, Math.round(x))} água(s) ao redor.`}>
    {#each REDE.slice(0, soltas) as p}
      <g class="agua solta"><circle cx={p[0]} cy={p[1]} r="7" /><text x={p[0]} y={p[1] + 3} text-anchor="middle">H₂O</text></g>
    {/each}

    {#if nCu === 2}
      <!-- eixo Cu···Cu -->
      <line class="cucu" x1="150" y1="68" x2="150" y2="132" />
      <text class="nota" x="158" y="104">Cu···Cu</text>
      <!-- quatro pontes carboxilato: O–C–O entre os dois Cu -->
      {#each PONTES as p}
        <path class="ponte" class:fundo={p.fundo} d={`M150,68 Q${150 + p.dx * 1.15},100 150,132`} />
        <g class="grupo" class:fundo={p.fundo}>
          <circle cx={150 + p.dx * 0.55 + (p.dx < 0 ? -0 : 0)} cy="78" r="4.5" class="o" />
          <circle cx={150 + p.dx * 0.55} cy="122" r="4.5" class="o" />
          <circle cx={150 + p.dx * 0.86} cy="100" r="5.5" class="c" />
        </g>
      {/each}
      <!-- os dois Cu -->
      <circle class="cu" cx="150" cy="66" r="12" /><text class="at" x="150" y="70" text-anchor="middle">Cu</text>
      <circle class="cu" cx="150" cy="134" r="12" /><text class="at" x="150" y="138" text-anchor="middle">Cu</text>
      <!-- águas axiais (só as ligadas) -->
      {#if axiais >= 1}
        <line class="lig" x1="150" y1="54" x2="150" y2="34" />
        <g class="agua"><circle cx="150" cy="26" r="9" /><text x="150" y="29" text-anchor="middle">H₂O</text></g>
      {:else}
        <circle class="vago" cx="150" cy="38" r="8" />
      {/if}
      {#if axiais >= 2}
        <line class="lig" x1="150" y1="146" x2="150" y2="166" />
        <g class="agua"><circle cx="150" cy="174" r="9" /><text x="150" y="177" text-anchor="middle">H₂O</text></g>
      {:else}
        <circle class="vago" cx="150" cy="162" r="8" />
      {/if}
    {:else}
      <!-- Cu isolado: dois carboxilatos κO (um O cada) e águas ao redor -->
      <circle class="cu" cx="150" cy="100" r="13" /><text class="at" x="150" y="104" text-anchor="middle">Cu</text>
      {#each [[-1, 'O'], [1, 'O']] as [s]}
        <line class="lig" x1={150 + Number(s) * 13} y1="100" x2={150 + Number(s) * 48} y2="100" />
        <circle class="o" cx={150 + Number(s) * 54} cy="100" r="6" />
        <circle class="c" cx={150 + Number(s) * 78} cy="86" r="6" />
        <circle class="o livre" cx={150 + Number(s) * 78} cy="62" r="5" />
      {/each}
      {#each [[0, -1], [0, 1], [-1, 1], [1, 1]].slice(0, Math.min(4, Math.round(x))) as [dx, dy]}
        <line class="lig" x1="150" y1="100" x2={150 + Number(dx) * 40} y2={100 + Number(dy) * 40} />
        <g class="agua"><circle cx={150 + Number(dx) * 46} cy={100 + Number(dy) * 46} r="9" /><text x={150 + Number(dx) * 46} y={103 + Number(dy) * 46} text-anchor="middle">H₂O</text></g>
      {/each}
    {/if}
  </svg>
  <figcaption class="legenda">
    {#if nCu === 2}
      <strong>Dímero em roda de pás</strong> (modelo do acetato): quatro carboxilatos em ponte unem os dois Cu²⁺ (d⁹), que ficam
      próximos o bastante para acoplar os spins (módulo 11). Distância Cu···Cu no acetato: 264 pm (van Niekerk e Schoening, 1953).
    {:else}
      <strong>Cu²⁺ isolado</strong>: cada carboxilato liga por um só oxigênio (κO); o outro O do grupo COO⁻ fica livre.
    {/if}
    Hipótese: {nCu} Cu por citrato, x = {x} H₂O ({axiais} na esfera do Cu, {soltas} soltas na rede).
    {#if pctCu !== null && pctAgua !== null}
      Seus dados: {fmt(pctCu)}% Cu e {fmt(pctAgua)}% H₂O{confere ? ', que fecham com a fórmula' : ' (a fórmula ainda não fecha)'}.
    {/if}
    Esquemático: sem distâncias nem ângulos.
  </figcaption>
</figure>

<style>
  .lupa { margin: 0; display: grid; gap: var(--espaco-2); }
  svg { width: 100%; height: auto; }
  .cu { fill: var(--redox); stroke: var(--texto); stroke-width: 1.2; }
  .at { fill: var(--superficie); font-family: var(--fonte-mono); font-size: 10px; font-weight: 600; }
  .o { fill: var(--aviso); stroke: var(--texto); stroke-width: 1; }
  .o.livre { fill: var(--superficie); }
  .c { fill: var(--texto-secundario); stroke: var(--texto); stroke-width: 1; }
  .ponte { fill: none; stroke: var(--texto-secundario); stroke-width: 2; }
  .ponte.fundo, .grupo.fundo { opacity: 0.45; }
  .cucu { stroke: var(--destaque); stroke-width: 2; stroke-dasharray: 4 4; }
  .nota { fill: var(--destaque-texto); font-family: var(--fonte-mono); font-size: 9px; }
  .lig { stroke: var(--texto-secundario); stroke-width: 2; }
  .vago { fill: none; stroke: var(--texto-secundario); stroke-width: 1.2; stroke-dasharray: 3 3; }
  .agua circle { fill: var(--superficie); stroke: var(--destaque); stroke-width: 1.5; }
  .agua text { fill: var(--texto); font-size: 7px; font-family: var(--fonte-mono); }
  .agua.solta circle { stroke: var(--texto-secundario); stroke-dasharray: 2 2; }
</style>
