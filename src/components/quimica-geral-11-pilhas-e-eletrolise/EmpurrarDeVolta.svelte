<script lang="ts">
  // Cena 4: a mesma pilha com uma fonte contra ela. Abaixo de 1,10 V descarrega; acima, recarrega.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { animar } from '../figura-viva/animar';
  import { lim } from '../figura-viva/gesto';
  import { corrente, dados } from '../../lib/quimica-geral-11-pilhas-e-eletrolise';
  let { descricao }: { descricao: string } = $props();
  const E = dados.daniell_V.valor, X = (v: number) => 50 + (v / 2.2) * 260;
  let v = $state(0), z = $state(0.6), t = $state(0), mexeu = $state(false);
  const i = $derived(Math.abs(v - E) < 0.03 ? 0 : corrente(E, v)), anda = $derived((i > 0 && z > 0) || (i < 0 && z < 1));
  $effect(() => { if (anda && mexeu) return animar((dt) => { t += dt * i; z = lim(z - dt * i * 0.05, 0, 1); }); });
  const poe = (x: number) => { v = lim(Math.round(x * 20) / 20, 0, 2.2); mexeu = true; }, f = (x: number) => x.toFixed(2).replace('.', ',');
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="Empurrar de volta">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    <path d="M 70 86 V 40 H 290 V 86" class="fio" /><rect x="138" y="16" width="84" height="48" rx="10" class="fonte" /><text x="180" y="36" text-anchor="middle" class="rot">fonte</text><text x="180" y="55" text-anchor="middle" class="rot-b">{f(v)} V</text>
    {#if anda && mexeu}{#each [0, 1, 2, 3, 4, 5, 6] as k (k)}{@const u = (((t * 0.3 + k / 7) % 1) + 1) % 1}<circle cx={70 + u * 220} cy="40" r="5" class="el" opacity={u > 0.29 && u < 0.71 ? 0 : 1} />{/each}{/if}
    <rect x="30" y="124" width="300" height="108" class="liq" /><path d="M 26 106 V 228 Q 26 236 34 236 H 326 Q 334 236 334 228 V 106" class="vidro-c" /><path d="M 180 112 V 234" class="poro" /><text x="180" y="104" text-anchor="middle" class="rot">parede porosa</text>
    <rect x={70 - 4 - z * 13} y="86" width={8 + z * 26} height="130" rx="2" class="zn" /><rect x={290 - 4 - (1 - z) * 13} y="86" width={8 + (1 - z) * 26} height="130" rx="2" class="cu" /><text x="100" y="146" class="rot-b">Zn</text><text x="260" y="146" text-anchor="end" class="rot-b">Cu</text><text x="106" y="222" class="rot">{i > 0 ? 'dissolve' : i < 0 ? 'cresce' : 'parado'}</text><text x="254" y="222" text-anchor="end" class="rot">{i > 0 ? 'cresce' : i < 0 ? 'dissolve' : 'parado'}</text>
    <path d="M 50 278 H 310" class="eixo" /><path d={`M ${X(E)} 266 v 24`} class="marca" /><text x={X(E)} y="308" text-anchor="middle" class="rot">1,10</text><text x="50" y="308" text-anchor="middle" class="rot">0</text><text x="310" y="308" text-anchor="middle" class="rot">2,20 V</text><circle cx={X(v)} cy="278" r="16" class="bot" /><Alca x={X(v)} y={278} rotulo="Tensão da fonte" min={0} max={220} valor={Math.round(v * 100)} texto={`${f(v)} volts`} aomover={(p) => poe(((p.x - 50) / 260) * 2.2)} aoseta={(d) => poe(v + d * 0.05)} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if !mexeu}A fonte empurra elétrons contra a pilha. Aumente devagar: o que acontece antes, em cima e depois da marca de 1,10 V?
    {:else if !i}Empate em 1,10 V: a fonte empurra tanto quanto a pilha. Nada anda.
    {:else if i > 0}{z <= 0 ? 'Zinco esgotado. Só uma fonte mais forte o traz de volta.' : `A pilha vence por ${f(i)} V: o zinco se dissolve. Está descarregando.`}
    {:else}{z >= 1 ? 'Recarregada: o zinco voltou inteiro.' : `A fonte vence por ${f(-i)} V: tudo anda ao contrário, e o zinco volta ao metal. Isto é eletrólise.`}{/if}
  </p>
</section>

<style>
  .liq { fill: var(--destaque); fill-opacity: 0.16; } .fio { fill: none; stroke: var(--texto); stroke-width: 3.2; } .fonte { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.4; } .zn { fill: var(--texto-secundario); stroke: var(--texto); stroke-width: 1.4; } .cu { fill: var(--solidos); stroke: var(--texto); stroke-width: 1.4; } .poro { stroke: var(--texto-secundario); stroke-width: 5; stroke-dasharray: 5 4; } .el { fill: var(--destaque); stroke: var(--superficie); stroke-width: 1.4; } .marca { stroke: var(--erro); stroke-width: 3; } .bot { fill: var(--destaque); }
</style>
