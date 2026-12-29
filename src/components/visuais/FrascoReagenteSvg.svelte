<svelte:options namespace="svg" />

<script lang="ts">
  // Frasco de reagente adaptado de "Reagent bottle" (DBCLS, via Bioicons, CC BY 4.0): contorno original, cores dos tokens e rótulo próprio.
  // Centrado em (0, 0); `altura` em unidades do SVG que o usa. Crédito em /creditos.
  let { altura = 96, cor = 'var(--destaque-suave)', nivel = 0.72, titulo, nota = '', letra = 11 }: { altura?: number; cor?: string; nivel?: number; titulo: string; nota?: string; letra?: number } = $props();
  const uid = $props.id();
  const k = $derived(altura / 434);
  const CORPO = 'M156.806 423.08c30.006-19.096 24.428-47.852 24.428-136.506 0-124.115 1.364-115.932-15.003-137.755l-27.278-40.917s4.092-5.456-2.728-10.912c0 0 20.58-18.982 4.214-23.074l-98.202.91c-16.367 4.092 4 20.8 4 20.8-6.82 5.456-2.728 10.912-2.728 10.912L16.23 147.455C-.136 169.278 2.27 161.1 1.228 285.21.412 382.16-3.6 403.751 32.568 425.692c0 0 25.129 7.843 60.59 7.843 35.462.001 63.648-10.456 63.648-10.456z';
</script>

<g transform={`scale(${k}) translate(-91 -217)`}>
  <clipPath id={`${uid}-f`}><path d={CORPO} /></clipPath>
  <path d={CORPO} class="vidro" />
  <g clip-path={`url(#${uid}-f)`}>
    <rect x="-5" y={434 - 300 * nivel} width="195" height="320" fill={cor} />
    <ellipse cx="91" cy={434 - 300 * nivel} rx="88" ry="13" class="menisco" style={`fill:${cor}`} />
    <path d="M20 170 Q14 260 18 380" class="reflexo" />
  </g>
  <path d={CORPO} class="contorno" style={`stroke-width:${2 / k}`} />
  <path d="M38.7 13.9V77.5c0 7.7 23.5 14 52.3 14s52.2-6.300 52.200-14V13.900Z" class="tampa" /><ellipse cx="91" cy="14.700" rx="52.200" ry="14" class="topo" />
  {#each [56, 74, 91, 108, 126] as x (x)}<line x1={x} y1="32" x2={x} y2="84" class="ranhura" />{/each}
</g>
<rect x={-86 * k} y={altura * 0.06} width={172 * k} height={nota ? letra * 2.9 : letra * 1.9} class="rotulo" />
<text y={altura * 0.06 + letra * 1.3} text-anchor="middle" class="nome" style={`font-size:${letra}px`}>{titulo}</text>
{#if nota}<text y={altura * 0.06 + letra * 2.4} text-anchor="middle" class="nota" style={`font-size:${letra * 0.88}px`}>{nota}</text>{/if}

<style>
  .vidro { fill: var(--superficie); }
  .menisco { stroke: var(--texto-secundario); stroke-width: 3; }
  .reflexo { fill: none; stroke: var(--superficie); stroke-width: 9; stroke-linecap: round; opacity: 0.8; }
  .contorno { fill: none; stroke: var(--texto); }
  .tampa { fill: var(--texto-secundario); }
  .topo { fill: var(--texto-secundario); stroke: var(--superficie); stroke-width: 3; }
  .ranhura { stroke: var(--superficie); stroke-width: 3; opacity: 0.5; }
  .rotulo { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 0.8; }
  .nome { font-weight: 600; fill: var(--texto); }
  .nota { fill: var(--texto-secundario); }
</style>
