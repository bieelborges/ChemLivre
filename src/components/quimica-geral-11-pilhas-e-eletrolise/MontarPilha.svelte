<script lang="ts">
  // Âncora: pilha de Daniell. Sem fio ou sem ponte a lâmpada não acende; com os dois, o zinco some e o cobre cresce.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { correr } from '../figura-viva/animar';
  let { descricao }: { descricao: string } = $props();
  let fio = $state(false), ponte = $state(false), t = $state(0), q = $state(0);
  const on = $derived(fio && ponte && q < 1);
  $effect(() => { if (on) return correr((dt) => { t += dt; q = Math.min(1, q + dt / 14); }); });
  const FIO = [[95, 92], [95, 42], [265, 42], [265, 92]], noFio = (u: number) => { const s = [50, 170, 50]; let d = u * 270; for (let i = 0; i < 3; i++) { if (d <= s[i]) return { x: FIO[i][0] + ((FIO[i + 1][0] - FIO[i][0]) * d) / s[i], y: FIO[i][1] + ((FIO[i + 1][1] - FIO[i][1]) * d) / s[i] }; d -= s[i]; } return { x: 265, y: 92 }; };
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="Montar a pilha">
  <svg viewBox="0 0 360 336" class="cena-svg" role="group" aria-label={descricao}>
    <rect x="42" y="150" width="112" height="96" rx="6" class="liq" /><rect x="208" y="150" width="112" height="96" rx="6" class="azul" style={`fill-opacity:${0.5 - q * 0.42}`} /><path d="M 38 130 V 242 Q 38 250 46 250 H 150 Q 158 250 158 242 V 130 M 204 130 V 242 Q 204 250 212 250 H 316 Q 324 250 324 242 V 130" class="vidro-c" />
    <rect x={95 - 13 + q * 7} y="92" width={26 - q * 14} height="138" rx="2" class="zn" /><rect x={265 - 9 - q * 7} y="92" width={18 + q * 14} height="138" rx="3" class="cu" /><text x="70" y="112" text-anchor="end" class="rot-b">zinco</text><text x="292" y="112" class="rot-b">cobre</text><text x="54" y="240" class="rot">Zn²⁺</text><text x="306" y="240" text-anchor="end" class="rot">Cu²⁺</text>
    {#if ponte}<path d="M 134 214 V 128 Q 134 116 146 116 H 216 Q 228 116 228 128 V 214" class="ponte" /><path d="M 134 214 V 128 Q 134 116 146 116 H 216 Q 228 116 228 128 V 214" class="gel" />{/if}
    {#if fio}<path d="M 95 92 V 42 H 265 V 92" class="fio" /><circle cx="180" cy="42" r="19" class="lamp" class:acesa={on} style={on ? `fill-opacity:${1 - q * 0.7}` : ''} /><path d="M 172 48 l 5 -12 l 6 12 l 5 -12" class="lig" />{/if}
    {#if on}{#each [0, 1, 2, 3, 4, 5] as i (i)}{@const p = noFio((t * 0.22 + i / 6) % 1)}<circle cx={p.x} cy={p.y} r="5.5" class="el" />{/each}{#each [0, 1, 2] as i (i)}{@const u = (t * 0.3 + i / 3) % 1}<text x={84 - u * 26} y={150 + ((i * 29) % 60) + u * 14} class="ion" opacity={1 - u}>Zn²⁺</text><text x={306 - u * 26} y={160 + ((i * 31) % 60)} text-anchor="end" class="ion b" opacity={u}>Cu²⁺</text>{/each}{@const w = (t * 0.25) % 1}<text x={196 - w * 56} y="112" text-anchor="middle" class="ion">←−</text>{/if}
    {#if !fio}<Peca casa={{ x: 94, y: 296 }} w={120} h={48} raio={60} mostrarLugares={true} alvos={[{ id: 'f', x: 180, y: 42, nome: 'topo dos dois metais' }]} rotulo="Fio com lâmpada" aoencaixar={() => (fio = true)}><path d="M -54 8 V -4 H 54 V 8" class="fio" /><circle cy="-4" r="14" class="lamp" /></Peca><text x="94" y="330" text-anchor="middle" class="rot">fio com lâmpada</text>{/if}
    {#if !ponte}<Peca casa={{ x: 268, y: 296 }} w={104} h={48} raio={60} mostrarLugares={true} alvos={[{ id: 'p', x: 181, y: 150, nome: 'entre os dois copos' }]} rotulo="Ponte salina" aoencaixar={() => (ponte = true)}><path d="M -40 14 V -4 Q -40 -14 -30 -14 H 30 Q 40 -14 40 -4 V 14" class="ponte" /><path d="M -40 14 V -4 Q -40 -14 -30 -14 H 30 Q 40 -14 40 -4 V 14" class="gel" /></Peca><text x="268" y="330" text-anchor="middle" class="rot">ponte salina</text>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if q >= 1}Acabou: os íons Cu²⁺ rarearam e o zinco afinou. A pilha não tinha eletricidade guardada, tinha uma reação por fazer.
    {:else if on}Acendeu. Os elétrons saem do zinco e vão ao cobre pelo fio; dentro, os íons fecham o circuito pela ponte.
    {:else if fio}Só o fio: nada. Sem saída para as cargas nos copos, os elétrons param logo. O que falta?
    {:else if ponte}Só a ponte: os íons podem andar, mas os elétrons não têm por onde ir.
    {:else}Zinco e cobre, cada um no seu sal. Encaixe o fio e a ponte. Dá para acender com uma peça só?{/if}
  </p>
  {#if fio || ponte}<button type="button" class="recomecar" onclick={() => { fio = false; ponte = false; q = 0; t = 0; }}>Recomeçar</button>{/if}
</section>

<style>
  .liq { fill: var(--texto-secundario); fill-opacity: 0.14; } .azul { fill: var(--destaque); } .zn { fill: var(--texto-secundario); stroke: var(--texto); stroke-width: 1.4; } .cu { fill: var(--solidos); stroke: var(--texto); stroke-width: 1.4; } .fio { fill: none; stroke: var(--texto); stroke-width: 3.4; } .ponte { fill: none; stroke: var(--texto-secundario); stroke-width: 17; } .gel { fill: none; stroke: var(--superficie); stroke-width: 12; } .lamp { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.4; } .lamp.acesa { fill: var(--aviso); } .el { fill: var(--destaque); stroke: var(--superficie); stroke-width: 1.4; } .ion { font-size: 12px; font-weight: 700; fill: var(--texto); }
</style>
