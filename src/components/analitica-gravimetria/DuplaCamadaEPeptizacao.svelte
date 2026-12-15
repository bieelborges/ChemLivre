<script lang="ts">
  // ============================================================
  // DuplaCamadaEPeptizacao.svelte — cena 2 do módulo 5 da Analítica.
  // Duas partículas coloidais de AgCl com excesso de Ag⁺ (camada de adsorção primária, +) e camada de contra-íons NO₃⁻ (−).
  // A espessura d da camada de contra-íons cai com o eletrólito (Fig. 12.2 e 12.3, p. 322) e as partículas só se aproximam até 2d.
  // Lavar com água pura tira o eletrólito, a camada incha, a repulsão volta e o coágulo se dispersa (peptização, p. 323);
  // HNO₃ diluído mantém a camada fina e é volátil (p. 323). Desenho esquemático, fora de escala; as espessuras em pixels são de desenho.
  // Sem movimento. Props: descricao (obrigatório)
  // ============================================================
  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  type Estado = 'coagulo' | 'agua' | 'acido';
  const ESTADOS: { id: Estado; rotulo: string; d: number; texto: string }[] = [
    { id: 'coagulo', rotulo: 'Coágulo (antes de lavar)', d: 8, texto: 'Camada fina: as partículas se aglomeram, sedimentam e ficam no filtro.' },
    { id: 'agua', rotulo: 'Lavar com água pura', d: 34, texto: 'Sem eletrólito, a camada incha e a repulsão volta: o coloide passa pelo filtro (peptização).' },
    { id: 'acido', rotulo: 'Lavar com HNO₃ diluído', d: 9, texto: 'A camada continua fina: o coágulo fica retido; o HNO₃ evapora na secagem.' },
  ];
  let ativo = $state<Estado>('coagulo');
  const est = $derived(ESTADOS.find((e) => e.id === ativo)!);
  const R = 26;
  const CY = 84;
  const centros = $derived([180 - (R + est.d), 180 + (R + est.d)]);
  const anguloPos = [0, 45, 90, 135, 180, 225, 270, 315];
  const polar = (cx: number, raio: number, a: number, desloc = 0) => ({
    x: cx + raio * Math.cos(((a + desloc) * Math.PI) / 180),
    y: CY + raio * Math.sin(((a + desloc) * Math.PI) / 180),
  });
  const peptizou = $derived(ativo === 'agua');
  const leitura = $derived(`${est.rotulo}: ${est.texto}`);
</script>

<section class="dup" data-area="solidos" aria-label="Dupla camada elétrica e peptização">
  <div class="botoes" role="group" aria-label="Etapa da lavagem">
    {#each ESTADOS as e (e.id)}
      <button type="button" class="botao botao-secundario" aria-pressed={ativo === e.id} onclick={() => (ativo = e.id)}>{e.rotulo}</button>
    {/each}
  </div>

  <svg viewBox="0 0 360 250" width="100%" role="img" aria-label={`${descricao} Agora: ${leitura}`} class="fig">
    {#each centros as cx, k (k)}
      <circle {cx} cy={CY} r={R + est.d} class="halo" />
      <circle {cx} cy={CY} r={R} class="particula" />
      <text x={cx} y={CY + 4} text-anchor="middle" class="agcl">AgCl</text>
      {#each anguloPos as a (a)}
        {@const p = polar(cx, R + 1, a)}
        {@const q = polar(cx, R + est.d * 0.75, a, 22)}
        <text x={p.x} y={p.y + 4} text-anchor="middle" class="mais">+</text>
        <text x={q.x} y={q.y + 4} text-anchor="middle" class="menos">−</text>
      {/each}
    {/each}
    <!-- distância mínima 2d -->
    <line x1={centros[0] + R} y1={CY + R + est.d + 12} x2={centros[1] - R} y2={CY + R + est.d + 12} class="cota" />
    <text x="180" y={CY + R + est.d + 26} text-anchor="middle" class="rotulo">distância mínima ≈ 2d</text>

    <!-- filtro -->
    <line x1="40" y1="206" x2="320" y2="206" class="filtro" />
    <text x="320" y="200" text-anchor="end" class="rotulo">filtro</text>
    {#if peptizou}
      {#each [90, 150, 210, 270] as x (x)}
        <circle cx={x} cy="226" r="3" class="coloide" />
      {/each}
      <text x="40" y="244" class="rotulo">filtrado turvo</text>
    {:else}
      <text x="40" y="228" class="rotulo">filtrado límpido</text>
    {/if}
    <text x="40" y="14" class="legenda">+ Ag⁺ adsorvido   − contra-íon NO₃⁻</text>
    <circle cx="48" cy="30" r="5" class="halo" />
    <text x="60" y="34" class="legenda">camada de contra-íons (d)</text>
  </svg>
  <p class="leitura" aria-live="polite">{leitura}</p>
</section>

<style>
  .dup {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .botoes {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
  }
  .botao[aria-pressed='true'] {
    background: var(--area-suave);
    color: var(--area);
    outline: 2px solid var(--area);
    outline-offset: 1px;
  }
  .botao:focus-visible {
    outline: var(--contorno-foco, 2px) solid var(--destaque);
    outline-offset: 2px;
  }
  .fig {
    max-width: 32rem;
    height: auto;
    overflow: visible;
  }
  .halo {
    fill: var(--area-suave);
    fill-opacity: 0.55;
    stroke: var(--area);
    stroke-width: 1.5;
    stroke-dasharray: 4 3;
  }
  .particula {
    fill: var(--superficie);
    stroke: var(--texto);
    stroke-width: 2;
  }
  .agcl {
    font-size: 11px;
    font-weight: 700;
    fill: var(--texto);
  }
  .mais {
    font-size: 13px;
    font-weight: 700;
    fill: var(--texto);
  }
  .menos {
    font-size: 13px;
    font-weight: 700;
    fill: var(--area);
  }
  .cota {
    stroke: var(--texto);
    stroke-width: 1.5;
  }
  .filtro {
    stroke: var(--texto);
    stroke-width: 2;
    stroke-dasharray: 5 3;
  }
  .coloide {
    fill: var(--texto-secundario);
  }
  .rotulo,
  .legenda {
    font-size: 11px;
    fill: var(--texto-secundario);
  }
  .leitura {
    margin: 0;
    min-height: 4.5em;
    font-size: var(--tamanho-rotulo);
    line-height: var(--linha-rotulo);
  }
</style>
