<script lang="ts">
  // Cena 3: três alavancas de Haber. Apertar, aquecer na medida e retirar a amônia para encher o tanque.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { correr } from '../figura-viva/animar';
  import { lim } from '../figura-viva/gesto';
  import { fracaoNH3, rapidez } from '../../lib/quimica-geral-10-equilibrio-e-ph';
  let { descricao }: { descricao: string } = $props();
  let P = $state(1), T = $state(400), aberta = $state(false), y = $state(0), tq = $state(0);
  const eq = $derived(fracaoNH3(T, P)), v = $derived(rapidez(T)), prod = $derived(v * eq);
  $effect(() => { if (tq < 1 && (Math.abs(y - eq) > 0.004 || (aberta && prod > 0.002))) return correr((dt) => { y += (eq - y) * Math.min(1, dt * (0.15 + 4 * v)); if (aberta) tq = Math.min(1, tq + dt * prod * 0.75); }); });
  const py = $derived(62 + (P / 200) * 58), n = $derived(Math.round(y * 24)), ty = $derived(232 - ((T - 400) / 400) * 150);
  const mP = (q: number) => (P = lim(Math.round(q), 1, 200)), mT = (q: number) => (T = lim(Math.round(q / 10) * 10, 400, 800));
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="A fábrica de amônia">
  <svg viewBox="0 0 360 318" class="cena-svg" role="group" aria-label={descricao}>
    <path d="M 74 30 V 236 H 206 V 30" class="lig" /><rect x="76" y={py + 12} width="128" height={224 - py - 1} class="gas" /><rect x="76" y={py} width="128" height="14" class="pist" /><path d={`M 140 ${py} V 24`} class="haste" /><circle cx="140" cy={py - 24} r="12" class="alca" /><text x="140" y="16" text-anchor="middle" class="rot-b">{P} bar</text>
    {#each Array.from({ length: 24 }) as _, i (i)}{@const h = 222 - py - 26}{@const x = 92 + (i % 6) * 19.5}{@const yy = py + 28 + (Math.floor(i / 6) + 0.5) * (h / 4) * 0.98}{#if (i * 7) % 24 < n}<circle cx={x} cy={yy} r="7" class="am" />{:else}<circle cx={x - 3} cy={yy} r="4" class="ga" /><circle cx={x + 3} cy={yy} r="4" class="ga" />{/if}{/each}
    <Alca x={140} y={py - 24} w={64} h={52} rotulo="Pistão" min={1} max={200} valor={P} texto={`${P} bar`} cursor="ns-resize" aomover={(p) => mP(((p.y + 24 - 62) / 58) * 200)} aoseta={(d) => mP(P - d * 20)} />
    <rect x="20" y="70" width="18" height="174" rx="9" class="vaso" /><rect x="23" y={ty} width="12" height={242 - ty} rx="5" class="merc" /><circle cx="29" cy={ty} r="11" class="alca" /><text x="6" y="58" class="rot-b">{T} K</text><Alca x={29} y={ty} w={56} h={50} rotulo="Temperatura" min={400} max={800} valor={T} texto={`${T} kelvin`} cursor="ns-resize" aomover={(p) => mT(400 + ((232 - p.y) / 150) * 400)} aoseta={(d) => mT(T - d * 20)} />
    <path d="M 206 206 H 270 V 178" class="cano" class:ab={aberta} /><g role="button" tabindex="0" class="valv" aria-label={aberta ? 'Fechar a saída de amônia' : 'Abrir a saída de amônia'} aria-pressed={aberta} onclick={() => (aberta = !aberta)} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); aberta = !aberta; } }}><rect x="212" y="180" width="52" height="52" class="toque" /><circle cx="238" cy="206" r="16" class="alca vazia" /><path d="M 224 206 H 252" class="torn" transform={`rotate(${aberta ? 0 : 90} 238 206)`} /></g><text x="238" y="246" text-anchor="middle" class="rot">{aberta ? 'aberta' : 'fechada'}</text>
    <rect x="252" y="54" width="92" height="124" rx="12" class="vaso" /><rect x="256" y={174 - tq * 116} width="84" height={tq * 116} rx="7" class="liq" /><text x="298" y="42" text-anchor="middle" class="rot-b">NH₃ {Math.round(tq * 100)}%</text>
    <text x="74" y="276" class="rot">no equilíbrio</text><rect x="166" y="265" width="178" height="13" rx="6" class="tr" /><rect x="166" y="265" width={eq * 178} height="13" rx="6" class="b1" /><text x="74" y="302" class="rot">rapidez</text><rect x="166" y="291" width="178" height="13" rx="6" class="tr" /><rect x="166" y="291" width={v * 178} height="13" rx="6" class="b2" />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if tq >= 1}Tanque cheio, com {P} bar e {T} K. Aperto, calor na medida e retirada constante: foi a receita de Haber.
    {:else if v < 0.1}{T} K e {P} bar: no equilíbrio haveria {Math.round(eq * 100)}% de amônia, mas demora demais para chegar. Aqueça.
    {:else if eq < 0.06}{T} K e {P} bar: rápido, mas quase nada vira amônia ({Math.round(eq * 100)}%). {P < 120 ? 'Aperte o pistão: quatro moléculas viram duas.' : 'Esfrie um pouco: a reação libera calor.'}
    {:else if !aberta}{T} K e {P} bar: parou em {Math.round(eq * 100)}%. Para ir além, retire a amônia pela torneira.
    {:else}Saindo amônia, a {P} bar e {T} K, e a reação repõe o que falta. Ache o ponto em que o tanque enche mais depressa.{/if}
  </p>
  {#if tq > 0}<button type="button" class="recomecar" onclick={() => { tq = 0; aberta = false; }}>Esvaziar o tanque</button>{/if}
</section>

<style>
  .gas { fill: var(--destaque-suave); opacity: 0.45; } .pist { fill: var(--texto-secundario); } .haste { stroke: var(--texto-secundario); stroke-width: 7; } .am { fill: var(--acidos); } .ga { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.4; } .vaso { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.2; } .merc { fill: var(--erro); } .cano { fill: none; stroke: var(--borda); stroke-width: 10; } .cano.ab { stroke: var(--acidos); } .torn { stroke: var(--destaque); stroke-width: 6; stroke-linecap: round; } .valv { cursor: pointer; outline-offset: 2px; } .liq, .b1 { fill: var(--acidos); } .tr { fill: var(--borda); opacity: 0.6; } .b2 { fill: var(--aviso); }
</style>
