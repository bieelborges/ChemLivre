<script lang="ts">
  // Âncora: acoplamento de Suzuki. O paládio recebe duas metades, uma de cada vez, e as solta unidas.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import Anel from '../figura-viva/Anel.svelte';
  let { descricao }: { descricao: string } = $props();
  let f = $state(0), base = $state(false), erro = $state(''), voltas = $state(0);
  const PD = { x: 180, y: 108 };
  const halo = () => { f = 1; erro = ''; }, boro = () => { if (f === 0) erro = 'cedo'; else if (!base) erro = 'base'; else { f = 2; erro = ''; } }, une = () => { f = 3; voltas++; };
</script>

{#snippet ar(x: number, y: number, c: string)}<g class={c}><Anel {x} {y} r={24} /></g>{/snippet}
<section role="group" class="bloco fv" data-area="estrutura" aria-label="A mesa de paládio">
  <svg viewBox="0 0 360 322" class="cena-svg" role="group" aria-label={descricao}>
    <circle cx={PD.x} cy={PD.y} r="62" class="mesa" /><circle cx={PD.x} cy={PD.y} r="24" class="pd" /><text x={PD.x} y={PD.y + 5} text-anchor="middle" class="rot-b">Pd{f === 1 || f === 2 ? '(II)' : '(0)'}</text>
    {#if f === 1 || f === 2}<path d="M 158 98 L 122 82" class="lig" />{/if}
    {#if f === 1}{@render ar(100, 72, 'a')}<path d="M 202 98 L 226 86" class="lig" /><circle cx="240" cy="80" r="16" class="br" /><text x="240" y="85" text-anchor="middle" class="bola-t">Br</text>
    {:else if f === 2}{@render ar(100, 72, 'a')}<path d="M 202 98 L 238 82" class="lig" />{@render ar(260, 72, 'b')}<circle cx="318" cy="150" r="16" class="br" /><text x="318" y="155" text-anchor="middle" class="bola-t">Br⁻</text>
    {:else if f === 3}<path d="M 159 224 H 201" class="nov" />{@render ar(138, 224, 'a')}{@render ar(222, 224, 'b')}<text x="180" y="274" text-anchor="middle" class="rot-b">bifenila</text>{/if}
    {#if f < 2}<text x="272" y="312" text-anchor="middle" class="rot">{base ? 'boronato' : 'ácido borônico'}</text>{/if}{#if f === 0}<text x="84" y="312" text-anchor="middle" class="rot">bromobenzeno</text>{/if}{#if !base && f < 2}<text x="40" y="172" text-anchor="middle" class="rot">base</text>{/if}
    {#if f < 2}<Peca casa={{ x: 246, y: 254 }} w={130} h={62} raio={64} mostrarLugares={false} alvos={[{ id: 'p', x: PD.x + 20, y: PD.y, nome: 'paládio' }]} rotulo={base ? 'Boronato' : 'Ácido borônico'} aoencaixar={boro}><path d="M 21 0 H 44" class="lig" />{@render ar(0, 0, 'b')}<circle cx="56" cy="0" r="14" class="bo" class:bas={base} /><text x="56" y="5" text-anchor="middle" class="bola-t">B{base ? '⁻' : ''}</text></Peca>{/if}
    {#if f === 0}<Peca casa={{ x: 72, y: 254 }} w={110} h={62} raio={64} mostrarLugares={false} alvos={[{ id: 'p', x: PD.x - 20, y: PD.y, nome: 'paládio' }]} rotulo="Bromobenzeno" aoencaixar={halo}><path d="M 21 0 H 40" class="lig" />{@render ar(0, 0, 'a')}<circle cx="52" cy="0" r="14" class="br" /><text x="52" y="5" text-anchor="middle" class="bola-t">Br</text></Peca>{/if}
    {#if !base && f < 2}<Peca casa={{ x: 40, y: 136 }} w={52} h={52} raio={44} mostrarLugares={false} alvos={[{ id: 'b', x: 302, y: 254, nome: 'boro' }]} rotulo="Hidróxido" aoencaixar={() => { base = true; erro = ''; }}><circle r="18" class="oh" /><text y="5" text-anchor="middle" class="bola-t">OH⁻</text></Peca>{/if}
    {#if f === 2}<Peca casa={{ x: 260, y: 72 }} w={56} h={56} raio={52} mostrarLugares={false} alvos={[{ id: 'a', x: 128, y: 72, nome: 'outro anel' }]} rotulo="Anel que veio do boro" aoencaixar={une}><circle r="28" fill="transparent" />{@render ar(0, 0, 'b')}</Peca>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if f === 3}Uniu dois anéis e saiu como entrou, Pd(0). {voltas > 1 ? `Já são ${voltas} voltas com o mesmo átomo: por isso basta uma pitada.` : 'Está pronto para outra volta.'}
    {:else if f === 2}O boro entregou o anel. Agora há duas metades na mesma mesa. Junte uma à outra.
    {:else if erro === 'cedo'}O paládio ainda não tem o que trocar. Comece pela peça com bromo.
    {:else if erro === 'base'}O boro não solta o anel: faltam elétrons a ele. Que peça da mesa pode dar elétrons ao boro?
    {:else if f === 1}O paládio entrou no meio da ligação C–Br e passou a Pd(II). {base ? 'Traga a peça de boro.' : 'Traga a outra metade.'}
    {:else if base}A base se ligou ao boro, que agora empurra elétrons para o anel. Comece pela peça com bromo.
    {:else}Dois anéis não se unem sozinhos. Leve as peças ao paládio, na ordem certa.{/if}
  </p>
  {#if f === 3}<button type="button" class="recomecar" onclick={() => { f = 0; base = false; erro = ''; }}>Outra volta</button>{/if}
</section>

<style>
  .mesa { fill: var(--superficie); stroke: var(--borda); stroke-width: 2; } .pd { fill: var(--aviso-suave); stroke: var(--aviso); stroke-width: 3; } .br { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 2.2; } .bo { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.2; } .bo.bas { fill: var(--destaque-suave); stroke: var(--destaque); } .oh { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 2.2; } .nov { stroke: var(--acidos); stroke-width: 6; } .a :global(.an) { fill: var(--redox-suave); }
</style>
