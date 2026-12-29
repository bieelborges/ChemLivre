<script lang="ts">
  // Âncora: Butler–Volmer com H⁺/H₂. Deslocar o potencial e ver as duas correntes se separarem; platina × chumbo.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { butlerVolmer, dados } from '../../lib/fisico-quimica-15-eletroquimica-e-corrosao';
  let { descricao }: { descricao: string } = $props();
  const M = 1.2, X = (e: number) => 190 + (e / M) * 140, Y = (j: number) => 226 - lim(j, -21, 21) * 2.6;
  let pb = $state(false), e = $state(0), ok = $state<string[]>([]), mexeu = $state(false);
  const j0 = $derived((pb ? dados.troca.chumbo_A_cm2 : dados.troca.platina_A_cm2) * 1000), b = $derived(butlerVolmer(j0, dados.troca.alfa, e)), bom = $derived(Math.abs(b.j) >= 10);
  const esp = (j: number) => lim(1.5 + Math.log10(Math.max(j, 1e-12) / 0.79) * 3.2 + 4, 0.8, 18), n = $derived(Math.round(lim(-b.j, 0, 20) / 2));
  const curva = $derived(Array.from({ length: 121 }, (_, i) => -M + (i * M) / 60).map((v) => `${X(v)},${Y(butlerVolmer(j0, 0.5, v).j)}`).join(' '));
  const poe = (v: number) => { e = lim(Math.round(v * 100) / 100, -M, M); mexeu = true; const k = pb ? 'Pb' : 'Pt'; if (Math.abs(butlerVolmer(j0, 0.5, e).j) >= 10 && !ok.includes(k)) ok = [...ok, k]; };
  const fj = (j: number) => { const a = Math.abs(j); return a >= 100 ? 'mais de 100' : a >= 0.01 ? a.toFixed(a >= 10 ? 0 : 2).replace('.', ',') : 'menos de 0,01'; }, fe = (v: number) => v.toFixed(2).replace('.', ',').replace('-', '−');
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="A troca que não para">
  <svg viewBox="0 0 360 318" class="cena-svg" role="group" aria-label={descricao}>
    <rect x="60" y="14" width="286" height="126" rx="10" class="sol" /><rect x="14" y="8" width="58" height="140" rx="6" class="pl" class:pb /><text x="43" y="84" text-anchor="middle" class="rot-b">{pb ? 'Pb' : 'Pt'}</text>
    <path d="M 78 52 H 168" class="seta c" style={`stroke-width:${esp(b.c)}`} /><path d="M 178 52 l -14 -10 v 20 z" class="pc" /><path d="M 178 104 H 90" class="seta a" style={`stroke-width:${esp(b.a)}`} /><path d="M 76 104 l 14 -10 v 20 z" class="pa" /><text x="190" y="57" class="rot">e⁻ sai: 2 H⁺ → H₂</text><text x="190" y="109" class="rot">e⁻ volta: H₂ → 2 H⁺</text>
    {#each Array.from({ length: n }) as _, i (i)}<circle cx={96 + ((i * 47) % 230)} cy={i % 2 ? 80 : 127} r={3 + (i % 3)} class="bol" />{/each}
    <path d={`M 50 226 H 336 M 190 170 V 284`} class="eixo" /><path d={`M 50 ${Y(10)} H 336 M 50 ${Y(-10)} H 336`} class="guia-c" /><polyline points={curva} class="curva-e" /><circle cx={X(e)} cy={Y(b.j)} r="6.5" class="ponto" /><text x="196" y="182" class="rot">corrente</text><text x="50" y={Y(10) - 5} class="rot">10 mA/cm²</text>
    <path d="M 50 300 H 330" class="eixo" /><circle cx={X(e)} cy="300" r="11" class="pega" /><text x="346" y="284" text-anchor="end" class="rot">{fe(e)} V</text>
    <Alca x={X(e)} y={300} rotulo="Sobrepotencial" min={-M} max={M} valor={e} texto={`${fe(e)} volts`} cursor="ew-resize" aomover={(p) => poe(((p.x - 190) / 140) * M)} aoseta={(d) => poe(e + d * 0.05)} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if ok.length === 2}Platina: cerca de 0,13 V. Chumbo: cerca de 1,1 V. O equilíbrio é o mesmo; o que muda é a rapidez da troca em repouso, milhões de vezes menor no chumbo.
    {:else if bom}Passou de 10 mA/cm² com {fe(e)} V. {pb ? 'O chumbo pede muito empurrão.' : 'Basta pouco na platina. E no chumbo?'}
    {:else if mexeu && e === 0}Nada passa, mas as duas setas continuam: a troca é igual nos dois sentidos.
    {:else if mexeu}{e < 0 ? 'Mais elétrons no metal: a ida ganha.' : 'Menos elétrons no metal: a volta ganha.'} Corrente: {fj(b.j)} mA/cm². Leve a 10.
    {:else}Em repouso o medidor marca zero, mas elétrons vão e voltam sem parar. Mude o potencial até passar 10 mA/cm².{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { pb = !pb; e = 0; mexeu = false; }}>{pb ? 'Voltar à platina' : 'Trocar por chumbo'}</button>
</section>

<style>
  .sol { fill: var(--destaque-suave); stroke: var(--borda); stroke-width: 1.6; } .pl { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.6; } .pl.pb { stroke-dasharray: 9 4; } .seta { fill: none; } .seta.c { stroke: var(--redox); } .seta.a { stroke: var(--aviso); } .pc { fill: var(--redox); } .pa { fill: var(--aviso); } .bol { fill: var(--superficie); stroke: var(--destaque); stroke-width: 1.6; } .pega { fill: var(--destaque); }
</style>
