<script lang="ts">
  // Cena 1 (âncora): a bola rola em G(ξ). Com a divisória, A e B não se misturam e G é uma reta; sem ela, a mistura cava o vale.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim, semMovimento } from '../figura-viva/gesto';
  import { animar } from '../figura-viva/animar';
  import { fundo, G, inclinacao, K } from '../../lib/fisico-quimica-07-equilibrio';
  let { descricao }: { descricao: string } = $props();

  let xi = $state(0.08), g0 = $state(1.2), abre = $state(0), solta = $state(false), jaRolou = $state(false);
  const mistura = $derived(abre > 0.6);
  const X = (x: number) => 40 + x * 264, Y = (g: number) => 212 - g * 17;
  const alvo = $derived(mistura ? fundo(g0) : g0 > 0 ? 0 : 1);
  const curva = $derived(Array.from({ length: 81 }, (_, k) => `${X(k / 80)},${Y(G(k / 80, g0, mistura))}`).join(' '));
  $effect(() => { if (!solta) return; const fim = alvo; if (semMovimento()) { xi = fim; solta = false; jaRolou = true; return; } return animar((dt) => { const d = fim - xi; if (Math.abs(d) < 0.003) { xi = fim; solta = false; jaRolou = true; } else xi += d * Math.min(1, dt * 3.2); }); });
  const s = $derived(xi < 0.004 || xi > 0.996 ? (mistura ? (xi < 0.5 ? -9 : 9) : g0) : inclinacao(xi, g0, mistura));
  const ang = $derived(-Math.atan((s * 17) / 264)), noFundo = $derived(Math.abs(xi - alvo) < 0.012);
  const nB = $derived(Math.round(xi * 20));
  const jit = (k: number, q: number) => Math.abs((Math.sin(k * 12.9898 + q * 78.233) * 43758.5453) % 1);
  const mol = (k: number) => { const b = k < nB; return mistura ? { x: 50 + jit(k, 1) * 250, y: 24 + jit(k, 2) * 40 } : { x: (b ? 186 : 50) + jit(k, 1) * 116, y: 24 + jit(k, 2) * 40 }; };
  const f1 = (n: number) => n.toFixed(1).replace('.', ',').replace('-', '−');
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="O vale de Gibbs">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    <rect x="40" y="14" width="272" height="62" rx="8" class="vidro-c" />
    {#each Array(20) as _, k (k)}{@const p = mol(k)}{#if k < nB}<rect x="-5" y="-5" width="10" height="10" rx="2" class="mb vai" style={`transform: translate(${p.x}px, ${p.y}px)`} />{:else}<circle r="5.4" class="ma vai" style={`transform: translate(${p.x}px, ${p.y}px)`} />{/if}{/each}
    <rect x="173" y={14 - abre * 56} width="6" height="62" class="div" /><path d={`M 176 ${84 - abre * 50} l -8 12 h 16 Z`} class="alca" transform={abre > 0.6 ? `rotate(180 176 ${40})` : ''} />
    <!-- curva -->
    <path d="M 40 110 V 290 H 312" class="eixo" /><text x="46" y="118" class="rot">G</text><text x="40" y="308" class="rot">só A</text><text x="304" y="308" text-anchor="end" class="rot">só B</text><text x="172" y="308" text-anchor="middle" class="rot">avanço ξ</text>
    <polyline points={curva} class="curva-e" />
    <line x1={X(xi) - 34 * Math.cos(ang)} y1={Y(G(xi, g0, mistura)) - 34 * Math.sin(ang)} x2={X(xi) + 34 * Math.cos(ang)} y2={Y(G(xi, g0, mistura)) + 34 * Math.sin(ang)} class="tan" />
    <circle cx={X(1)} cy={Y(g0)} r="6" class="alca vazia" /><path d={`M ${X(1) + 14} ${Y(g0) - 5} l 5 -8 l 5 8 M ${X(1) + 14} ${Y(g0) + 5} l 5 8 l 5 -8`} class="alca" /><text x="354" y={Y(g0) - 20} text-anchor="end" class="rot">ΔrG°</text>
    <circle cx={X(xi)} cy={Y(G(xi, g0, mistura)) - 9} r="9" class="bola-v" />
    <Alca x={176} y={abre > 0.6 ? 40 : 86} h={48} rotulo="Divisória entre A e B" min={0} max={1} valor={mistura ? 1 : 0} texto={mistura ? 'aberta' : 'fechada'} cursor="ns-resize" aomover={(p) => (abre = lim((86 - p.y) / 46, 0, 1))} aoseta={(d) => (abre = d > 0 ? 1 : 0)} aosoltar={() => { abre = abre > 0.4 ? 1 : 0; jaRolou = false; }} />
    <Alca x={X(1) + 18} y={Y(g0)} rotulo="Ponta da curva: energia de Gibbs padrão de reação" min={-4} max={4} valor={Math.round(g0 * 10) / 10} texto={`${f1(g0)} quilojoules por mol`} cursor="ns-resize" aomover={(p) => { g0 = lim((212 - p.y) / 17, -4, 4); jaRolou = false; }} aoseta={(d) => { g0 = lim(g0 + d * 0.5, -4, 4); jaRolou = false; }} />
    <Alca x={X(xi)} y={Y(G(xi, g0, mistura)) - 9} rotulo="Bola: avanço da reação" min={0} max={100} valor={Math.round(xi * 100)} texto={`${Math.round(xi * 100)} por cento de B`} cursor="ew-resize" aomover={(p) => { solta = false; xi = lim((p.x - 40) / 264, 0, 1); }} aoseta={(d) => { solta = false; xi = lim(xi + d * 0.05, 0, 1); }} aosoltar={() => (solta = true)} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if solta}A bola desce: a reação anda para onde G diminui.
    {:else if !mistura && jaRolou}{g0 > 0 ? 'A bola voltou para A puro.' : 'A bola foi até B puro.'} Sem mistura, G é uma reta e só há duas paradas: tudo ou nada. Agora puxe a divisória para cima.
    {:else if !mistura}A e B estão separados por uma divisória. Arraste a bola e solte. Onde ela para?
    {:else if noFundo}{Math.round(xi * 100)}% de B. Aqui a reta azul fica deitada: Δ<sub>r</sub>G = 0, e a reação não anda para nenhum lado. K = {K(g0) < 0.1 ? K(g0).toFixed(2).replace('.', ',') : f1(K(g0))}. Suba ou desça a ponta direita e solte a bola de novo.
    {:else}Misturar baixa G, e a reta virou um vale. {jaRolou ? '' : 'Arraste a bola a um lado e solte.'} Inclinação aqui: {Math.abs(s) > 8 ? 'quase vertical' : `${f1(s)} kJ/mol`}.{/if}
  </p>
</section>

<style>
  .ma { fill: var(--destaque); } .mb { fill: var(--redox); } .vai { transition: transform 0.4s; } .div { fill: var(--texto); } .tan { stroke: var(--destaque); stroke-width: 3; stroke-linecap: round; } .bola-v { fill: var(--solidos); stroke: var(--superficie); stroke-width: 1.5; }
  .curva-e { stroke: var(--texto); } .alca.vazia { fill: var(--superficie); } @media (prefers-reduced-motion: reduce) { .vai { transition: none; } }
</style>
