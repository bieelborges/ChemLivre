<script lang="ts">
  // CurvaCaseina.svelte — régua de pH: o palpite do aluno, a carga da caseína e a curva do sólido, que só aparece
  // até o pH por onde o leite já passou. A forma da curva é didática.
  import { fmt } from '../../../lab/formato';
  import { PH0, PI, fracaoSolida } from '../../../lab/modelos/caseina';
  import type { BancadaCaseina } from '../../../lab/motor/caseina-do-leite.svelte';
  let { b }: { b: BancadaCaseina } = $props();
  const MIN = 3, MAX = 7;
  const X = (p: number) => 20 + ((Math.max(MIN, Math.min(MAX, p)) - MIN) / (MAX - MIN)) * 264;
  const Y = (f: number) => 104 - f * 74;
  let svg: SVGSVGElement;
  let palpite = $state(6);
  let geracao = 0;
  $effect(() => { if (b.geracao !== geracao) { geracao = b.geracao; palpite = 6; } });
  const aberto = $derived(b.prev === null && b.acido === 0 && b.fichasLidas);
  const marca = $derived(b.prev ?? palpite);
  const vista = $derived.by(() => {
    const p: string[] = [];
    for (let x = PH0; x >= Math.max(MIN, b.pHmin) - 1e-9; x -= 0.05) p.push(`${X(x).toFixed(1)},${Y(fracaoSolida(x)).toFixed(1)}`);
    return p.join(' ');
  });
  const mudar = (v: number) => { if (aberto) palpite = Math.round(Math.max(MIN, Math.min(MAX, v)) * 10) / 10; };
  const doPonteiro = (e: PointerEvent) => { const r = svg.getBoundingClientRect(); mudar(MIN + ((((e.clientX - r.left) / r.width) * 304 - 20) / 264) * (MAX - MIN)); };
  function tecla(e: KeyboardEvent) {
    const d = { ArrowLeft: -0.1, ArrowDown: -0.1, ArrowRight: 0.1, ArrowUp: 0.1 }[e.key];
    if (d) { e.preventDefault(); mudar(palpite + d); }
  }
</script>

<div class="curva-c">
  <p><strong>{aberto ? 'Em que pH o leite talha?' : `pH ${fmt(b.pH, 2)}`}</strong>{#if !aberto && b.posto} · {fmt(b.solido * 100, 0)}% da caseína em flocos{/if}</p>
  <svg bind:this={svg} viewBox="0 0 304 158" role="group" aria-label="Régua de pH, de 3 a 7">
    <rect class="pos" x={X(MIN)} y="112" width={X(PI) - X(MIN)} height="14" /><rect class="neg" x={X(PI)} y="112" width={X(MAX) - X(PI)} height="14" />
    {#if b.acido > 0}
      <text class="t" x={X(3.7)} y="123" text-anchor="middle">carga +</text><text class="t" x={X(5.9)} y="123" text-anchor="middle">carga −</text>
      <polyline class="curva" points={vista} />
    {:else}<rect class="tapa" x={X(MIN)} y="112" width={X(MAX) - X(MIN)} height="14" />{/if}
    <line class="eixo" x1="20" x2="284" y1="104" y2="104" />
    <text class="t" x="20" y="14">sólido</text>
    {#each [3, 4, 5, 6, 7] as p}<text class="t" x={X(p)} y="141" text-anchor="middle">{p}</text>{/each}
    <text class="t" x="304" y="156" text-anchor="end">pH</text>
    {#if b.posto && b.acido > 0}<circle class="agora" cx={X(b.pH)} cy={Y(b.solido)} r="5.5" />{/if}
    <!-- palpite -->
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <g class="marca" class:solta={aberto} class:some={b.prev === null && b.acido > 0} role="slider" tabindex={aberto ? 0 : -1} aria-label="Seu palpite de pH" aria-valuemin={MIN} aria-valuemax={MAX} aria-valuenow={marca} aria-valuetext={`pH ${fmt(marca, 1)}`} aria-disabled={!aberto}
      onpointerdown={(e) => { if (aberto) { e.currentTarget.setPointerCapture(e.pointerId); doPonteiro(e); } }} onpointermove={(e) => { if (e.buttons) doPonteiro(e); }} onkeydown={tecla}>
      <rect class="alvo" x={X(marca) - 22} y="16" width="44" height="112" />
      <line x1={X(marca)} x2={X(marca)} y1="34" y2="126" />
      <rect class="placa" x={X(marca) - 19} y="17" width="38" height="18" rx="4" /><text class="num" x={X(marca)} y="30" text-anchor="middle">{fmt(marca, 1)}</text>
    </g>
  </svg>
  {#if aberto}<button type="button" class="botao botao-principal" onclick={() => b.prever(palpite)}>Meu palpite é {fmt(palpite, 1)}</button>
  {:else}<p class="legenda">{b.prev !== null ? 'A linha é o seu palpite. ' : ''}{b.acido > 0 ? 'A curva aparece conforme o pH anda; a forma dela é didática.' : 'A curva aparece quando o ácido entrar.'}</p>{/if}
</div>

<style>
  .curva-c { display: grid; gap: var(--espaco-1); justify-items: start; }
  .curva-c p { margin: 0; }
  svg { display: block; width: 100%; max-width: 26rem; height: auto; }
  .t { fill: var(--texto); font-family: var(--fonte-texto); font-size: 11px; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1.2; }
  .pos { fill: var(--erro-suave); }
  .neg { fill: var(--destaque-suave); }
  .tapa { fill: var(--fundo); stroke: var(--borda); }
  .curva { fill: none; stroke: var(--destaque); stroke-width: 2.6; }
  .agora { fill: var(--destaque); stroke: var(--superficie); stroke-width: 2; }
  .marca line { stroke: var(--texto); stroke-width: 1.8; stroke-dasharray: 4 3; }
  .placa { fill: var(--texto); }
  .num { fill: var(--superficie); font-family: var(--fonte-texto); font-size: 12px; font-weight: 600; }
  .alvo { fill: transparent; }
  .solta { cursor: ew-resize; touch-action: none; }
  .some { display: none; }
  .marca:focus-visible { outline: none; }
  .marca:focus-visible .placa { stroke: var(--destaque); stroke-width: 3; }
</style>
