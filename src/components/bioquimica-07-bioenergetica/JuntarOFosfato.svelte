<script lang="ts">
  // Cena 3: empurrar o fosfato contra o ADP (cargas negativas se repelem) até travar; solto antes da hora, ele volta.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import Peca from '../figura-viva/Peca.svelte';
  import { animar } from '../figura-viva/animar';
  import { lim } from '../figura-viva/gesto';
  import { repulsao } from '../../lib/bioquimica-07-bioenergetica';
  let { descricao }: { descricao: string } = $props();
  const X0 = 326, X1 = 206;
  let p = $state(0), solto = $state(true), preso = $state(false), abriu = $state(false), voltou = $state(false), pico = $state(0);
  const x = $derived(X0 - p * (X0 - X1)), E = $derived(repulsao(p));
  $effect(() => { if (solto && !preso && p > 0) return animar((dt) => { p = Math.max(0, p - dt * (0.5 + p * 2.6)); if (p === 0 && !abriu) voltou = true; }); });
  const poe = (v: number) => { solto = false; abriu = false; p = lim(v, 0, 1); pico = Math.max(pico, p); if (p > 0.97) { p = 1; preso = true; solto = true; } };
  const curva = Array.from({ length: 61 }, (_, i) => i / 60).map((q) => `${X0 - q * (X0 - X1)},${268 - repulsao(q) * 2.6}`).join(' ');
</script>

{#snippet fosfato(cx: number, cargas: number[], nome: string)}<g transform={`translate(${cx} 92)`}>{#each cargas as a (a)}<g transform={`rotate(${a})`}><line x1="0" y1="0" x2="32" y2="0" class="lig" /><g transform={`translate(34 0) rotate(${-a})`}><circle r="11" class="ox" /><text y="4.5" text-anchor="middle" class="bola-t">−</text></g></g>{/each}<circle r="17" class="fosf" /><text y="5" text-anchor="middle" class="bola-t">{nome}</text></g>{/snippet}
<section role="group" class="bloco fv" data-area="acidos" aria-label="Juntar o que se repele">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    <rect x="8" y="72" width="66" height="40" rx="8" class="ade" /><text x="41" y="96" text-anchor="middle" class="bola-t">adenosina</text><path d="M 74 92 H 90 M 118 92 H 150" class="lig" />
    {@render fosfato(108, [90], 'P')}{@render fosfato(166, preso ? [-90] : [-90, 90], 'P')}
    {#if preso}<path d={`M 183 92 H ${X1}`} class="lig forte" />{/if}
    {@render fosfato(x, preso ? [-60, 60] : [-70, 70], 'P')}
    {#if !preso && p > 0.15}<path d={`M ${x - 26} 92 h ${10 + E * 0.7} m -7 -6 l 7 6 l -7 6`} class="empurra" />{/if}
    <text x="16" y="26" class="rot-b">{preso ? 'ATP' : 'ADP + fosfato'}</text>
    <!-- energia -->
    <path d="M 190 178 V 268 H 344" class="eixo" /><text x="184" y="184" text-anchor="end" class="rot">energia</text><polyline points={curva} class="curva-f" /><circle cx={x} cy={268 - E * 2.6} r="6" class="ponto" /><text x="344" y="288" text-anchor="end" class="rot">distância</text>
    <text x="184" y="210" text-anchor="end" class="rot-b">{E.toFixed(1).replace('.', ',')} kJ/mol</text>
    {#if !preso}<Alca {x} y={92} w={64} h={96} rotulo="Fosfato solto" min={0} max={100} valor={Math.round(p * 100)} texto={`${Math.round(E)} de 30,5 quilojoules por mol`} cursor="grab" aomover={(q) => poe((X0 - q.x) / (X0 - X1))} aoseta={(d) => { poe(p - d * 0.25); }} aosoltar={() => (solto = true)} />
    {:else}<Peca casa={{ x: 62, y: 262 }} w={92} h={58} raio={60} alvos={[{ id: 'l', x: 192, y: 92, nome: 'ligação entre os fosfatos' }]} rotulo="Enzima que corta ATP" aoencaixar={() => { preso = false; abriu = true; solto = true; p = 0.96; }}><path d="M -30 -14 Q 0 -30 30 -14 L 30 14 Q 0 26 -30 14 L -14 0 Z" class="enz" /><text x="6" y="5" text-anchor="middle" class="bola-t">enzima</text></Peca>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if preso}Travou: ATP. Parece uma mola armada, mas não dispara sozinha: na água, a barreira passa de 200 kJ/mol. Leve a enzima até a ligação.
    {:else if abriu}Disparou. As cargas se afastam, o fosfato livre distribui a dele por quatro oxigênios e a água abraça os dois pedaços.
    {:else if p > 0.3}As cargas negativas empurram de volta com {Math.round(E)} kJ/mol. Não solte: falta pouco.
    {:else if voltou}Voltou para longe: negativo não gosta de negativo. Empurre até o fim, sem soltar.
    {:else}ADP e fosfato têm cargas negativas. Empurre o fosfato até a ponta do ADP e sinta quanto isso custa.{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { p = 0; preso = false; abriu = false; voltou = false; }}>Recomeçar</button>
</section>

<style>
  .ade { fill: var(--acidos-suave); stroke: var(--acidos); stroke-width: 2; } .fosf { fill: var(--aviso-suave); stroke: var(--aviso); stroke-width: 2; } .ox { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 1.8; } .forte { stroke: var(--destaque); stroke-width: 4; } .empurra { fill: none; stroke: var(--erro); stroke-width: 3; } .curva-f { fill: none; stroke: var(--texto-secundario); stroke-width: 2; } .enz { fill: var(--coordenacao-suave); stroke: var(--coordenacao); stroke-width: 2; stroke-linejoin: round; }
</style>
