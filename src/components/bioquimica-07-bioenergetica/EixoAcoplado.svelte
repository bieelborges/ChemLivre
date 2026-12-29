<script lang="ts">
  // Âncora: duas roldanas no mesmo eixo; sem o pino (enzima) o ATP cai à toa, com ele a glicose sobe. Alturas em escala de energia.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import Peca from '../figura-viva/Peca.svelte';
  import { animar } from '../figura-viva/animar';
  import { lim } from '../figura-viva/gesto';
  let { descricao }: { descricao: string } = $props();
  const K = 4.6, HA = 30.5 * K, HG = 13.8 * K, CX = 172, CY = 62, r = 22, Rg = (r * 30.5) / 13.8;
  let pino = $state(false), p = $state(0), solto = $state(true), perdeu = $state(false), fez = $state(false);
  $effect(() => { if (solto && p > 0 && p < 1) return animar((dt) => { p = p > 0.5 ? Math.min(1, p + dt * 1.6) : Math.max(0, p - dt * 1.6); if (p >= 1) fim(); }); });
  const fim = () => { if (pino) fez = true; else perdeu = true; };
  const ya = $derived(118 + p * HA), yg = $derived(272 - (pino ? p * HG : 0)), ang = $derived((p * HA) / Rg * (180 / Math.PI));
  const zera = () => { p = 0; fez = false; };
</script>

<section role="group" class="bloco fv" data-area="acidos" aria-label="Duas reações no mesmo eixo">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    <path d="M 20 306 H 340" class="eixo" /><path d={`M 30 ${288 - HG + 16} H 122`} class="guia-c" /><text x="24" y={288 - HG + 10} class="rot">+13,8</text>
    <!-- roldanas -->
    <g transform={`rotate(${ang} ${CX} ${CY})`}><circle cx={CX} cy={CY} r={Rg} class="roda" />{#each [0, 60, 120] as a (a)}<path d={`M ${CX - Rg} ${CY} H ${CX + Rg}`} transform={`rotate(${a} ${CX} ${CY})`} class="raio" />{/each}</g>
    <g transform={`rotate(${pino ? ang : 0} ${CX} ${CY})`}><circle cx={CX} cy={CY} r={r} class="roda2" /><path d={`M ${CX - r} ${CY} H ${CX + r}`} class="raio" /></g>
    <path d={`M ${CX - r} ${CY} L 98 ${yg - 26}`} class="corda" /><path d={`M ${CX + Rg} ${CY} V ${ya - 22}`} class="corda" />
    {#if pino}<rect x={CX - 9} y={CY - 9} width="18" height="18" rx="4" class="pino" />{:else}<circle cx={CX} cy={CY} r="7" class="furo" />{/if}
    <!-- pesos -->
    <g transform={`translate(98 ${yg})`}><rect x="-46" y="-24" width="92" height="40" rx="8" class="gli" /><text y="-4" text-anchor="middle" class="bola-t">glicose</text>{#if fez}<circle cx="46" cy="-4" r="12" class="fosf" /><text x="46" y="0" text-anchor="middle" class="bola-t">P</text>{/if}</g>
    <g transform={`translate(${CX + Rg} ${ya})`}><rect x="-34" y="-20" width="68" height="40" rx="8" class="atp" /><text y="5" text-anchor="middle" class="bola-t">{p >= 1 ? 'ADP' : 'ATP'}</text></g>
    <path d={`M ${CX + Rg - 34} ${118 + HA + 24} h 100`} class="guia-c" /><text x="322" y={118 + HA + 28} class="rot">−30,5</text>
    {#if p >= 1 && !pino}{#each [0, 1, 2] as k (k)}<path d={`M ${CX + Rg + 46 + k * 14} ${ya + 14} q 7 -8 0 -16 q -7 -8 0 -16`} class="calor" />{/each}{/if}
    {#if p < 1}<Alca x={CX + Rg} y={ya} w={76} h={52} rotulo="Peso de ATP" min={0} max={100} valor={Math.round(p * 100)} texto={`desceu ${Math.round(p * 30.5)} de 30,5 quilojoules por mol`} cursor="grab" aomover={(q) => { solto = false; p = lim((q.y - 118) / HA, 0, 1); if (p >= 1) fim(); }} aoseta={(d) => { solto = false; p = lim(p - d * 0.2, 0, 1); if (p > 0.99) { p = 1; fim(); } }} aosoltar={() => (solto = true)} />{/if}
    {#if !pino}<Peca casa={{ x: 44, y: 62 }} w={76} h={56} raio={46} alvos={[{ id: 'e', x: CX, y: CY, nome: 'centro do eixo' }]} rotulo="Pino: hexoquinase" aoencaixar={() => { pino = true; zera(); }}><rect x="-9" y="-9" width="18" height="18" rx="4" class="pino" /></Peca><text x="44" y="96" text-anchor="middle" class="rot-b">hexoquinase</text>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if fez}O ATP desceu 30,5 e a glicose subiu 13,8. Saldo: −16,7 kJ/mol. A constante de equilíbrio foi de 0,004 para cerca de 800.
    {:else if pino}Eixo travado: agora uma reação não anda sem a outra. Puxe o ATP para baixo de novo.
    {:else if perdeu && p >= 1}O ATP caiu, mas a energia virou calor e a glicose nem se mexeu. Falta algo que prenda as duas reações. Leve o pino ao eixo.
    {:else}Pôr um fosfato na glicose é ladeira acima. O ATP desce mais do que ela sobe. Puxe o peso de ATP: será que basta?{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { pino = false; perdeu = false; zera(); }}>Recomeçar</button>
</section>

<style>
  .roda { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.4; } .roda2 { fill: var(--acidos-suave); stroke: var(--texto); stroke-width: 2; } .raio { stroke: var(--texto-secundario); stroke-width: 1.4; } .corda { stroke: var(--texto); stroke-width: 2; } .furo { fill: var(--superficie); stroke: var(--erro); stroke-width: 2; stroke-dasharray: 3 3; } .pino { fill: var(--destaque); stroke: var(--texto); stroke-width: 1.6; }
  .gli { fill: var(--acidos-suave); stroke: var(--acidos); stroke-width: 2; } .atp { fill: var(--aviso-suave); stroke: var(--aviso); stroke-width: 2; } .fosf { fill: var(--aviso-suave); stroke: var(--aviso); stroke-width: 1.8; } .calor { fill: none; stroke: var(--erro); stroke-width: 2.6; stroke-linecap: round; }
</style>
