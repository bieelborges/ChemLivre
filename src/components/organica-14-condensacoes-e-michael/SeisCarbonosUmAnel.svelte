<script lang="ts">
  // Cena 5: anelação de Robinson = Michael + aldólica interna, montada no próprio hexágono.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  let { descricao }: { descricao: string } = $props();
  const V = [{ x: 186, y: 88 }, { x: 236, y: 117 }, { x: 236, y: 175 }, { x: 186, y: 204 }, { x: 136, y: 175 }, { x: 136, y: 117 }];
  let f = $state(0), erro = $state(false);
  const P5 = $derived(f === 2 ? V[5] : { x: 88, y: 118 });
  const l = (a: { x: number; y: number }, b: { x: number; y: number }) => `M ${a.x} ${a.y} L ${b.x} ${b.y}`;
</script>

{#snippet at(x: number, y: number, t: string, k = '', r = 15)}<circle cx={x} cy={y} {r} class={'g ' + k} /><text {x} y={y + 4} text-anchor="middle" class="bola-t">{t}</text>{/snippet}
{#snippet doador()}<path d="M 0 0 L -50 -29 L -74 -58 M -46 -31 L -70 -60 M -50 -29 L -28 -60 M 0 0 L 34 -18" class="lig" />{@render at(-74, -60, 'O', 'o', 14)}{@render at(-26, -62, 'CH₃')}{@render at(-50, -29, 'C', f === 1 ? 'e' : '')}{@render at(40, -22, 'CO₂Et', '', 22)}{@render at(0, 0, f ? 'CH' : 'CH⁻', f ? '' : 'n', 17)}{/snippet}
<section role="group" class="bloco fv" data-area="estrutura" aria-label="Seis carbonos, um anel">
  <svg viewBox="0 0 360 290" class="cena-svg" role="group" aria-label={descricao}>
    <path d={`${l(V[2], V[3])} ${l(V[3], V[4])} ${l(V[4], P5)} M ${V[4].x - 3} ${V[4].y + 4} L ${V[4].x - 33} ${V[4].y + 22} M ${V[4].x + 2} ${V[4].y + 11} L ${V[4].x - 28} ${V[4].y + 29}`} class="lig" />{#if f === 0}<path d="M 228 170 L 184 195" class="lig" />{/if}{#if f}<path d={l(V[1], V[2])} class="nov" />{/if}{#if f === 2}<path d={l(V[5], V[0])} class="nov" /><path d="M 145 121 L 186 97" class="nov" />{/if}
    {@render at(98, 202, 'O', 'o', 14)}{@render at(V[4].x, V[4].y, 'C', f === 0 ? 'e' : '')}{@render at(V[3].x, V[3].y, f ? 'CH₂' : 'CH')}{@render at(V[2].x, V[2].y, 'CH₂', f === 0 ? 'e' : '')}{#if f !== 1}{@render at(P5.x, P5.y, f === 2 ? 'CH' : 'CH₃')}{/if}
    {#if f === 1}<g transform={`translate(${V[1].x} ${V[1].y})`}>{@render doador()}</g><Peca casa={P5} w={52} h={52} raio={48} mostrarLugares={false} alvos={[{ id: 'c', x: V[0].x, y: V[0].y, nome: 'carbonila da outra ponta' }]} rotulo="Carbono da ponta" aoencaixar={() => (f = 2)}>{@render at(0, 0, 'CH₂⁻', 'n', 18)}</Peca>
    {:else if f === 2}<path d={`${l(V[0], V[1])} M 186 88 V 48 M 236 117 L 270 99`} class="lig" />{@render at(186, 40, 'CH₃')}{@render at(276, 95, 'CO₂Et', '', 22)}{@render at(V[0].x, V[0].y, 'C')}{@render at(V[1].x, V[1].y, 'CH')}<circle cx="60" cy="60" r="19" class="agua" /><text x="60" y="65" text-anchor="middle" class="bola-t">H₂O</text>
    {:else}<Peca casa={{ x: 284, y: 92 }} w={120} h={100} raio={44} mostrarLugares={false} alvos={[{ id: 'b', x: V[2].x + 14, y: V[2].y - 26, nome: 'ponta da dupla' }, { id: 'c', x: V[4].x + 4, y: V[4].y - 26, nome: 'carbono da carbonila' }]} rotulo="Acetoacetato sem um H" aoencaixar={(k) => { if (k === 'b') { f = 1; erro = false; } else erro = true; }}>{@render doador()}</Peca>{/if}
    <text x="186" y="262" text-anchor="middle" class="rot-b">{f === 0 ? '3-buten-2-ona' : f === 1 ? 'produto de Michael' : 'anel de Robinson'}</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if f === 2}Fechou! A aldólica uniu as pontas, saiu água, e onde havia duas cadeias há um anel de seis com dupla conjugada. Assim se constroem os anéis de esteroides.
    {:else if f === 1}Michael feito: agora há duas C=O com três carbonos entre elas. A cadeia já está quase em roda. Leve a ponta em azul à carbonila que falta.
    {:else if erro}Na C=O ele até entra, mas sai de novo: este enolato é estável demais para ficar ali. O encaixe firme é na ponta da dupla.
    {:else}Embaixo, uma enona, com dois carbonos que aceitam elétrons (em laranja). Leve o acetoacetato a um deles.{/if}
  </p>
  {#if f === 2}<button type="button" class="recomecar" onclick={() => (f = 0)}>Recomeçar</button>{/if}
</section>

<style>
  .g { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.2; } .g.o { fill: var(--erro-suave); stroke: var(--erro); } .g.n { fill: var(--destaque-suave); stroke: var(--destaque); } .g.e { fill: var(--aviso-suave); stroke: var(--aviso); } .nov { stroke: var(--acidos); stroke-width: 5; } .agua { fill: none; stroke: var(--destaque); stroke-width: 2.2; stroke-dasharray: 4 3; } .bola-t { font-size: 11.5px; }
</style>
